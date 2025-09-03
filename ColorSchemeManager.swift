//
//  ColorSchemeManager.swift
//  PomodoroTimer
//
//  Created by Suim Park on 8/18/25.
//

import SwiftUI

class ColorSchemeManager: ObservableObject {
    @Published var colorScheme: ColorScheme? = nil
    
    init() {
        // Load saved setting from UserDefaults
        let savedScheme = UserDefaults.standard.string(forKey: "colorScheme")
        switch savedScheme {
        case "dark":
            self.colorScheme = .dark
        case "light":
            self.colorScheme = .light
        default:
            self.colorScheme = nil // Follow system setting
        }
    }
    
    func setColorScheme(_ scheme: ColorScheme?) {
        self.colorScheme = scheme
        
        // Save to UserDefaults
        switch scheme {
        case .dark:
            UserDefaults.standard.set("dark", forKey: "colorScheme")
        case .light:
            UserDefaults.standard.set("light", forKey: "colorScheme")
        case .none:
            UserDefaults.standard.removeObject(forKey: "colorScheme")
        }
    }
}
