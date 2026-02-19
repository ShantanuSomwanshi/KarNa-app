// Prevents additional console window on Windows in release
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::fs;
use tauri::{
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    AppHandle, Manager,
};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};
use aes_gcm::{
    aead::{Aead, KeyInit},
    Aes256Gcm, Nonce,
};
use base64::{engine::general_purpose, Engine as _};

// --- ENCRYPTION KEYS ---
const KEY: &[u8; 32] = b"a-very-secret-key-for-karna-2026"; 
const NONCE: &[u8; 12] = b"unique-nonce"; // 12 bytes

// --- TAURI COMMANDS ---

#[tauri::command]
fn save_data(app_handle: AppHandle, content: String) -> Result<(), String> {
    let path = app_handle.path().app_local_data_dir()
        .map_err(|e| e.to_string())?
        .join("storage.enc");
    
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    
    let key = Aes256Gcm::new(KEY.into());
    let nonce = Nonce::from_slice(NONCE);

    let ciphertext = key
        .encrypt(nonce, content.as_bytes())
        .map_err(|e| format!("Encryption failed: {}", e))?;

    let encoded = general_purpose::STANDARD.encode(ciphertext);
    fs::write(path, encoded).map_err(|e| e.to_string())?;
    
    Ok(())
}

#[tauri::command]
fn load_data(app_handle: AppHandle) -> Result<String, String> {
    let path = app_handle.path().app_local_data_dir()
        .map_err(|e| e.to_string())?
        .join("storage.enc");

    if !path.exists() {
        return Ok("{}".to_string());
    }

    let encoded = fs::read_to_string(path).map_err(|e| e.to_string())?;
    let ciphertext = general_purpose::STANDARD.decode(encoded)
        .map_err(|e| format!("Decode failed: {}", e))?;

    let key = Aes256Gcm::new(KEY.into());
    let nonce = Nonce::from_slice(NONCE);

    let plaintext = key
        .decrypt(nonce, ciphertext.as_ref())
        .map_err(|e| format!("Decryption failed: {}", e))?;

    String::from_utf8(plaintext).map_err(|e| e.to_string())
}

// --- MAIN RUNNER ---

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .setup(|app| {
            // 1. Create Tray Menu Items
            let quit_i = MenuItem::with_id(app, "quit", "Quit KarNa", true, None::<&str>)?;
            let show_i = MenuItem::with_id(app, "show", "Show App", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show_i, &quit_i])?;

            // 2. Build System Tray
            let _tray = TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .menu(&menu)
                .on_menu_event(|app_handle: &AppHandle, event| {
                    match event.id.as_ref() {
                        "quit" => app_handle.exit(0),
                        "show" => {
                            if let Some(window) = app_handle.get_webview_window("main") {
                                window.show().unwrap();
                                window.set_focus().unwrap();
                            }
                        }
                        _ => {}
                    }
                })
                .build(app)?;

            // 3. Register Global Shortcut (Alt+S)
            let shortcut = Shortcut::new(Some(Modifiers::ALT), Code::KeyS);
            app.global_shortcut().on_shortcut(shortcut, move |app_handle, _shortcut, event| {
                if event.state() == ShortcutState::Pressed {
                    if let Some(window) = app_handle.get_webview_window("main") {
                        if window.is_visible().unwrap() {
                            window.hide().unwrap();
                        } else {
                            window.show().unwrap();
                            window.set_focus().unwrap();
                        }
                    }
                }
            })?;

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![save_data, load_data])
        .on_window_event(|window, event| match event {
            tauri::WindowEvent::CloseRequested { api, .. } => {
                window.hide().unwrap();
                api.prevent_close();
            }
            _ => {}
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}