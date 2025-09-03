//
//  PomodoroTimerApp.swift
//  PomodoroTimer
//
//  Created by Suim Park on 8/17/25.
//

import SwiftUI

@main
struct PomodoroTimerApp: App {
    @StateObject private var colorSchemeManager = ColorSchemeManager()
    
    init() {
        // Request notification permission on app launch
        NotificationManager.shared.requestNotificationPermission()
    }
    
    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(colorSchemeManager)
                .preferredColorScheme(colorSchemeManager.colorScheme)
        }
    }
}
