// Sem janela de console no Windows
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager, WebviewUrl, WebviewWindowBuilder, WindowEvent,
};

/// O app é uma moldura nativa do site: sempre a versão mais nova, mesma sala, mesma lógica.
const SITE: &str = "https://resenhaax.github.io/app/";

/// Chromium (WebView2) sem "economia" de fundo: a call e os timers continuam com a janela escondida.
#[cfg(windows)]
const ARGS: &str = "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection \
--disable-background-timer-throttling --disable-renderer-backgrounding \
--autoplay-policy=no-user-gesture-required";

/// Número do build (vem do GitHub Actions). 0 = compilação local: sem aviso de atualização.
const BUILD: &str = match option_env!("BUILD_NUMBER") {
    Some(b) => b,
    None => "0",
};

/// Roda dentro do site: confere a última versão no GitHub e mostra uma faixa "Atualizar".
const AVISO_UPDATE: &str = r#"
window.ResenhaPC=true;
(()=>{const B=+"__BUILD__"||0,R="resenhaax/resenhaax.github.io";if(!B)return;
async function c(){try{const r=await fetch("https://api.github.com/repos/"+R+"/releases/latest");if(!r.ok)return;
const m=/Build #(\d+)/.exec((await r.json()).body||"");if(!m||+m[1]<=B||document.getElementById("rs-upd"))return;
const a=document.createElement("a");a.id="rs-upd";a.href="https://github.com/"+R+"/releases/latest/download/Resenha-Setup.exe";
a.textContent="Nova versão do Resenha disponível — clique para atualizar";
a.style.cssText="position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:99999;background:#1f6bff;color:#fff;font:600 14px system-ui;padding:10px 16px;border-radius:12px;text-decoration:none;box-shadow:0 6px 24px #0008";
a.onclick=()=>setTimeout(()=>a.remove(),800);document.body.appendChild(a);setTimeout(()=>a.remove(),120000)}catch(e){}}
setTimeout(c,8000);setInterval(c,3*3600*1000)})();
"#;

/// Abre um endereço no navegador padrão, sem janela de console.
fn abrir_fora(url: &str) {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let _ = std::process::Command::new("rundll32")
            .args(["url.dll,FileProtocolHandler", url])
            .creation_flags(0x08000000)
            .spawn();
    }
    #[cfg(not(windows))]
    {
        let _ = std::process::Command::new("xdg-open").arg(url).spawn();
    }
}

fn mostrar(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.show();
        let _ = w.unminimize();
        let _ = w.set_focus();
    }
}

#[allow(deprecated)]
fn main() {
    tauri::Builder::default()
        // um só Resenha aberto: abrir de novo só traz a janela de volta
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            mostrar(app);
        }))
        .setup(|app| {
            let url = SITE.parse().expect("url do site");
            #[allow(unused_mut)]
            let mut b = WebviewWindowBuilder::new(app, "main", WebviewUrl::External(url))
                .title("Resenha")
                .inner_size(1100.0, 760.0)
                .min_inner_size(380.0, 520.0)
                .initialization_script(&AVISO_UPDATE.replace("__BUILD__", BUILD))
                // links de download do GitHub abrem no navegador (antes a janela do app navegava para o .exe e congelava)
                .on_navigation(|url| {
                    let h = url.host_str().unwrap_or("");
                    if h == "github.com" || h.ends_with(".githubusercontent.com") {
                        abrir_fora(url.as_str());
                        return false;
                    }
                    true
                });
            #[cfg(windows)]
            {
                b = b.additional_browser_args(ARGS);
            }
            let janela = b.build()?;

            // fechar (X) = ir para a bandeja; a call continua
            let alvo = janela.clone();
            janela.on_window_event(move |e| {
                if let WindowEvent::CloseRequested { api, .. } = e {
                    api.prevent_close();
                    let _ = alvo.hide();
                }
            });

            let abrir = MenuItem::with_id(app, "abrir", "Abrir Resenha", true, None::<&str>)?;
            let sair = MenuItem::with_id(app, "sair", "Sair", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&abrir, &sair])?;
            let mut t = TrayIconBuilder::new()
                .tooltip("Resenha")
                .menu(&menu)
                .menu_on_left_click(false)
                .on_menu_event(|app, ev| match ev.id.as_ref() {
                    "abrir" => mostrar(app),
                    "sair" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, ev| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = ev
                    {
                        mostrar(tray.app_handle());
                    }
                });
            if let Some(i) = app.default_window_icon() {
                t = t.icon(i.clone());
            }
            t.build(app)?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o Resenha");
}
