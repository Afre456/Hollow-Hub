#!/bin/bash
# Hollow Hub — gera o projeto Android nativo (Kotlin + WebView) em ./android
# no mesmo estilo do projeto.sh do launcherandroidbk-apk: tudo nasce de heredocs.
# Pré-requisito: o app web já compilado em ./dist  (npm run build).
# Depois:  gradle -p android assembleDebug --no-daemon
set -e
cd "$(dirname "$0")"

if [ ! -f dist/index.html ]; then
  echo "ERRO: dist/index.html não existe. Rode 'npm run build' antes." >&2
  exit 1
fi

VER=$(node -p "require('./package.json').version" 2>/dev/null || echo "1.0.0")
VCODE=${GITHUB_RUN_NUMBER:-1}

A=android
rm -rf "$A"
mkdir -p $A/app/src/main/java/com/hollowhub/app $A/app/src/main/assets $A/app/src/main/res/values $A/app/src/main/res/drawable $A/app/src/main/res/mipmap-anydpi-v26 $A/app/src/main/res/mipmap-anydpi

cat > $A/settings.gradle.kts <<'EOF_FILE'
pluginManagement { repositories { google(); mavenCentral(); gradlePluginPortal() } }
dependencyResolutionManagement { repositories { google(); mavenCentral() } }
rootProject.name = "HollowHub"
include(":app")
EOF_FILE

cat > $A/build.gradle.kts <<'EOF_FILE'
plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "1.9.24" apply false
}
EOF_FILE

cat > $A/gradle.properties <<'EOF_FILE'
org.gradle.jvmargs=-Xmx2g -Dfile.encoding=UTF-8
EOF_FILE

cat > $A/app/build.gradle.kts <<'EOF_FILE'
plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
android {
    namespace = "com.hollowhub.app"
    compileSdk = 34
    defaultConfig {
        applicationId = "com.hollowhub.app"
        minSdk = 24
        targetSdk = 34
        versionCode = __VCODE__
        versionName = "__VER__"
    }
    signingConfigs {
        create("hollowhub") {
            storeFile = file("hollowhub.p12")
            storeType = "pkcs12"
            storePassword = "hollowhub2026"
            keyAlias = "hollowhub"
            keyPassword = "hollowhub2026"
        }
    }
    buildTypes {
        getByName("debug") {
            signingConfig = signingConfigs.getByName("hollowhub")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}
EOF_FILE
sed -i "s/__VCODE__/$VCODE/; s/__VER__/$VER/" $A/app/build.gradle.kts

cat > $A/app/src/main/AndroidManifest.xml <<'EOF_FILE'
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET"/>
    <uses-permission android:name="android.permission.CAMERA"/>
    <uses-feature android:name="android.hardware.camera" android:required="false"/>
    <application android:label="Hollow Hub" android:icon="@mipmap/ic_launcher" android:roundIcon="@mipmap/ic_launcher" android:theme="@android:style/Theme.Black.NoTitleBar" android:usesCleartextTraffic="true">
        <activity android:name=".MainActivity" android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden|screenLayout|smallestScreenSize|uiMode"
            android:launchMode="singleTask"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN"/>
                <category android:name="android.intent.category.LAUNCHER"/>
            </intent-filter>
        </activity>
    </application>
</manifest>
EOF_FILE

cat > $A/app/src/main/java/com/hollowhub/app/MainActivity.kt <<'EOF_FILE'
package com.hollowhub.app

import android.Manifest
import android.app.Activity
import android.app.AlertDialog
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.JsResult
import android.webkit.PermissionRequest
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import java.io.ByteArrayInputStream

class MainActivity : Activity() {
    lateinit var web: WebView
    var chooser: ValueCallback<Array<Uri>>? = null
    var pendingSave: String? = null
    var pendingPerm: PermissionRequest? = null

    companion object {
        // O app web é servido de dentro do APK por este endereço https "virtual".
        // Assim os módulos JS do Vite funcionam (file:// bloqueia) e o localStorage fica estável.
        const val HOST = "appassets.androidplatform.net"
        const val START = "https://appassets.androidplatform.net/index.html"
        const val BG = 0xFF07090F.toInt()
    }

    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        window.statusBarColor = BG
        window.navigationBarColor = BG
        web = WebView(this)
        web.setBackgroundColor(BG)
        setContentView(web)
        val s = web.settings
        s.javaScriptEnabled = true
        s.domStorageEnabled = true
        s.allowFileAccess = false
        s.allowContentAccess = false
        // Vinculação com o PC: o app (https virtual) fala com o PC por http na rede local; os dados do save não são sensíveis e o PC exige chave.
        s.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
        web.addJavascriptInterface(Bridge(), "HollowNative")
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(v: WebView, r: WebResourceRequest): WebResourceResponse? {
                val u = r.url
                if (u.host != HOST || r.method != "GET") return null
                return serve(u.path ?: "/")
            }

            override fun shouldOverrideUrlLoading(v: WebView, r: WebResourceRequest): Boolean {
                val u = r.url
                if (u.host == HOST) return false
                if (r.isForMainFrame) {
                    // Links da wiki etc. abrem no navegador, o app não sai da tela.
                    if (u.scheme == "https") {
                        try { startActivity(Intent(Intent.ACTION_VIEW, u)) } catch (e: ActivityNotFoundException) { }
                    }
                    return true
                }
                return false
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onJsAlert(v: WebView, u: String, m: String, r: JsResult): Boolean {
                AlertDialog.Builder(this@MainActivity).setMessage(m)
                    .setPositiveButton("OK") { _, _ -> r.confirm() }
                    .setOnCancelListener { r.cancel() }.show()
                return true
            }

            override fun onJsConfirm(v: WebView, u: String, m: String, r: JsResult): Boolean {
                AlertDialog.Builder(this@MainActivity).setMessage(m)
                    .setPositiveButton("OK") { _, _ -> r.confirm() }
                    .setNegativeButton("Cancelar") { _, _ -> r.cancel() }
                    .setOnCancelListener { r.cancel() }.show()
                return true
            }

            // Câmera (só para ler o QR de vinculação): pede a permissão do Android na hora e só libera para o próprio app.
            override fun onPermissionRequest(request: PermissionRequest) {
                runOnUiThread {
                    if (request.origin.host != HOST || !request.resources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) {
                        request.deny()
                        return@runOnUiThread
                    }
                    if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                        request.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE))
                    } else {
                        pendingPerm?.deny()
                        pendingPerm = request
                        requestPermissions(arrayOf(Manifest.permission.CAMERA), 7)
                    }
                }
            }

            override fun onShowFileChooser(w: WebView, cb: ValueCallback<Array<Uri>>, p: FileChooserParams): Boolean {
                chooser?.onReceiveValue(null)
                chooser = cb
                try {
                    val i = Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
                    startActivityForResult(i, 1)
                } catch (e: Exception) {
                    chooser = null
                    cb.onReceiveValue(null)
                }
                return true
            }
        }
        web.loadUrl(START)
    }

    fun serve(p: String): WebResourceResponse {
        var path = p.trimStart('/')
        if (path.isEmpty()) path = "index.html"
        if (path.contains("..")) return notFound()
        return try {
            val text = path.endsWith(".html") || path.endsWith(".js") || path.endsWith(".css") || path.endsWith(".json") || path.endsWith(".svg")
            WebResourceResponse(mime(path), if (text) "UTF-8" else null, assets.open(path))
        } catch (e: Exception) {
            notFound()
        }
    }

    fun notFound(): WebResourceResponse {
        return WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", emptyMap(), ByteArrayInputStream(ByteArray(0)))
    }

    fun mime(p: String): String {
        return when (p.substringAfterLast('.', "").lowercase()) {
            "html" -> "text/html"
            "js", "mjs" -> "text/javascript"
            "css" -> "text/css"
            "json", "map" -> "application/json"
            "png" -> "image/png"
            "jpg", "jpeg" -> "image/jpeg"
            "webp" -> "image/webp"
            "svg" -> "image/svg+xml"
            "ico" -> "image/x-icon"
            "woff2" -> "font/woff2"
            "woff" -> "font/woff"
            "txt" -> "text/plain"
            else -> "application/octet-stream"
        }
    }

    @Suppress("DEPRECATION")
    override fun onRequestPermissionsResult(code: Int, perms: Array<out String>, res: IntArray) {
        super.onRequestPermissionsResult(code, perms, res)
        if (code != 7) return
        val r = pendingPerm
        pendingPerm = null
        if (r == null) return
        if (res.isNotEmpty() && res[0] == PackageManager.PERMISSION_GRANTED) r.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) else r.deny()
    }

    override fun onBackPressed() {
        // O app web registra window.onBack (ex.: fecha a imagem ampliada). Se não tratou, sai.
        web.evaluateJavascript("(window.onBack?window.onBack():false)") { r ->
            if (r != "true") super@MainActivity.onBackPressed()
        }
    }

    @Suppress("DEPRECATION")
    override fun onActivityResult(req: Int, res: Int, data: Intent?) {
        super.onActivityResult(req, res, data)
        if (req == 1) {
            val cb = chooser
            chooser = null
            val u = data?.data
            cb?.onReceiveValue(if (res == RESULT_OK && u != null) arrayOf(u) else null)
        } else if (req == 2) {
            val t = pendingSave
            pendingSave = null
            val u = data?.data
            if (res == RESULT_OK && u != null && t != null) {
                try {
                    contentResolver.openOutputStream(u, "wt")?.use { it.write(t.toByteArray(Charsets.UTF_8)) }
                    toast("Progresso exportado")
                } catch (e: Exception) {
                    toast("Falha ao salvar o arquivo")
                }
            }
        }
    }

    fun toast(m: String) {
        runOnUiThread { Toast.makeText(this, m, Toast.LENGTH_SHORT).show() }
    }

    // Ponte "HollowNative" (mesma API do app de Windows).
    inner class Bridge {
        @JavascriptInterface
        fun saveFile(name: String, text: String) {
            runOnUiThread {
                pendingSave = text
                try {
                    val i = Intent(Intent.ACTION_CREATE_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/json")
                        .putExtra(Intent.EXTRA_TITLE, name)
                    startActivityForResult(i, 2)
                } catch (e: Exception) {
                    pendingSave = null
                    toast("Não foi possível abrir o seletor de arquivos")
                }
            }
        }
    }
}
EOF_FILE

cat > $A/app/src/main/res/values/colors.xml <<'EOF_FILE'
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="hollow_bg">#07090F</color>
</resources>
EOF_FILE

cat > $A/app/src/main/res/drawable/ic_hollow_fg.xml <<'EOF_FILE'
<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <group android:scaleX="0.8" android:scaleY="0.8" android:pivotX="54" android:pivotY="54" android:translateY="3">
        <path
            android:pathData="M43,32 C40,24 35,18 29,14 C37,13 46,18 49,28 C47,30 45,31 43,32 Z"
            android:fillColor="#C9A961"/>
        <path
            android:pathData="M65,32 C68,24 73,18 79,14 C71,13 62,18 59,28 C61,30 63,31 65,32 Z"
            android:fillColor="#C9A961"/>
        <path
            android:pathData="M54,26 C42,26 33,36 33,52 C33,67 42,80 54,86 C66,80 75,67 75,52 C75,36 66,26 54,26 Z"
            android:fillColor="#E8F1FF"/>
        <path
            android:pathData="M41,50 C46,49 51,55 50,63 C44,62 40,57 41,50 Z"
            android:fillColor="#07090F"/>
        <path
            android:pathData="M67,50 C62,49 57,55 58,63 C64,62 68,57 67,50 Z"
            android:fillColor="#07090F"/>
    </group>
</vector>
EOF_FILE

cat > $A/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml <<'EOF_FILE'
<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/hollow_bg"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
    <monochrome android:drawable="@drawable/ic_hollow_fg"/>
</adaptive-icon>
EOF_FILE
# ícones PNG (legado e camada adaptativa) feitos a partir da arte oficial do app
cp -r build/android-icons/. $A/app/src/main/res/

# O app web compilado (Vite) vira o conteúdo do APK.
cp -r dist/. $A/app/src/main/assets/

# Chave de assinatura do APK (PKCS12; alias hollowhub).
base64 -d > $A/app/hollowhub.p12 <<'EOF_B64'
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
EOF_B64

echo "Projeto Android pronto em ./$A  (versão $VER, build $VCODE)"
echo "Agora: gradle -p $A assembleDebug --no-daemon"
