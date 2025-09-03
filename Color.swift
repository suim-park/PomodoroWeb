//
//  Color.swift
//  PomodoroTimer
//
//  Created by Suim Park on 8/17/25.
//

import SwiftUI

extension Color {
    // App-specific colors that work in both light and dark mode
    static let pomodoroRed = Color("PomodoroRed")
    static let pomodoroGreen = Color("PomodoroGreen")
    static let pomodoroBlue = Color("PomodoroBlue")
    static let pomodoroOrange = Color("PomodoroOrange")
    
    // Background colors
    static let primaryBackground = Color("PrimaryBackground")
    static let secondaryBackground = Color("SecondaryBackground")
    static let cardBackground = Color("CardBackground")
    
    // Text colors
    static let primaryText = Color("PrimaryText")
    static let secondaryText = Color("SecondaryText")
}

// Fallback colors if custom colors are not defined
extension Color {
    static let fallbackPomodoroRed = Color(
        light: Color(red: 1.0, green: 0.23, blue: 0.19),
        dark: Color(red: 1.0, green: 0.27, blue: 0.23)
    )
    
    static let fallbackPomodoroGreen = Color(
        light: Color(red: 0.20, green: 0.78, blue: 0.35),
        dark: Color(red: 0.24, green: 0.82, blue: 0.39)
    )
    
    static let fallbackPomodoroBlue = Color(
        light: Color(red: 0.0, green: 0.48, blue: 1.0),
        dark: Color(red: 0.04, green: 0.52, blue: 1.0)
    )
    
    static let fallbackCardBackground = Color(
        light: Color(.systemGray6),
        dark: Color(.systemGray5)
    )
}

extension Color {
    init(light: Color, dark: Color) {
        self.init(UIColor { traitCollection in
            switch traitCollection.userInterfaceStyle {
            case .dark:
                return UIColor(dark)
            default:
                return UIColor(light)
            }
        })
    }
}
