//
//  SettingsView.swift
//  PomodoroTimer
//
//  Created by Suim Park on 8/17/25.
//

import SwiftUI

struct SettingsView: View {
    @State private var workDuration = 25
    @State private var shortBreakDuration = 5
    @State private var longBreakDuration = 15
    @State private var sessionsUntilLongBreak = 4
    @EnvironmentObject var colorSchemeManager: ColorSchemeManager
    
    @Binding var isShowingSettings: Bool
    let onStart: (Int, Int, Int, Int) -> Void
    
    var body: some View {
        NavigationView {
            Form {
                Section(header: Text("Appearance")) {
                    VStack(alignment: .leading, spacing: 12) {
                        Text("Theme")
                            .font(.subheadline)
                            .fontWeight(.medium)
                            .foregroundColor(.primary)
                        
                        HStack(spacing: 12) {
                            // System theme button
                            ThemeButton(
                                title: "System",
                                icon: "iphone",
                                isSelected: colorSchemeManager.colorScheme == nil,
                                action: { colorSchemeManager.setColorScheme(nil) }
                            )
                            
                            // Light theme button
                            ThemeButton(
                                title: "Light",
                                icon: "sun.max",
                                isSelected: colorSchemeManager.colorScheme == .light,
                                action: { colorSchemeManager.setColorScheme(.light) }
                            )
                            
                            // Dark theme button
                            ThemeButton(
                                title: "Dark",
                                icon: "moon",
                                isSelected: colorSchemeManager.colorScheme == .dark,
                                action: { colorSchemeManager.setColorScheme(.dark) }
                            )
                        }
                    }
                    .padding(.vertical, 8)
                }
                
                Section(header: Text("Timer Settings")) {
                    HStack {
                        Text("Work Time")
                            .foregroundColor(.primary)
                        Spacer()
                        
                        HStack(spacing: 12) {
                            // Custom styled value display
                            Text("\(workDuration) min")
                                .font(.system(.body, design: .rounded, weight: .semibold))
                                .foregroundColor(.white)
                                .frame(width: 70, height: 32)
                                .background(Color.red)
                                .cornerRadius(8)
                            
                            Stepper("", value: $workDuration, in: 1...60)
                                .labelsHidden()
                        }
                    }
                    
                    HStack {
                        Text("Short Break")
                            .foregroundColor(.primary)
                        Spacer()
                        
                        HStack(spacing: 12) {
                            Text("\(shortBreakDuration) min")
                                .font(.system(.body, design: .rounded, weight: .semibold))
                                .foregroundColor(.white)
                                .frame(width: 70, height: 32)
                                .background(Color.green)
                                .cornerRadius(8)
                            
                            Stepper("", value: $shortBreakDuration, in: 1...30)
                                .labelsHidden()
                        }
                    }
                    
                    HStack {
                        Text("Long Break")
                            .foregroundColor(.primary)
                        Spacer()
                        
                        HStack(spacing: 12) {
                            Text("\(longBreakDuration) min")
                                .font(.system(.body, design: .rounded, weight: .semibold))
                                .foregroundColor(.white)
                                .frame(width: 70, height: 32)
                                .background(Color.blue)
                                .cornerRadius(8)
                            
                            Stepper("", value: $longBreakDuration, in: 5...60)
                                .labelsHidden()
                        }
                    }
                }
                
                Section(header: Text("Session Settings")) {
                    HStack {
                        Text("Long Break Interval")
                            .foregroundColor(.primary)
                        Spacer()
                        
                        HStack(spacing: 12) {
                            Text("\(sessionsUntilLongBreak)")
                                .font(.system(.body, design: .rounded, weight: .bold))
                                .foregroundColor(.white)
                                .frame(width: 50, height: 32)
                                .background(Color.orange)
                                .cornerRadius(8)
                            
                            Stepper("", value: $sessionsUntilLongBreak, in: 2...10)
                                .labelsHidden()
                        }
                    }
                }
                
                Section {
                    Button(action: startPomodoro) {
                        HStack {
                            Spacer()
                            Text("Start Pomodoro")
                                .font(.headline)
                                .foregroundColor(.white)
                            Spacer()
                        }
                        .padding()
                        .background(
                            RoundedRectangle(cornerRadius: 10)
                                .fill(Color.green)
                        )
                    }
                    .buttonStyle(PlainButtonStyle())
                    .listRowBackground(Color.clear)
                }
            }
            .navigationTitle("Pomodoro Settings")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button("Close") {
                        isShowingSettings = false
                    }
                    .font(.subheadline)
                    .foregroundColor(.blue)
                }
            }
        }
        .preferredColorScheme(colorSchemeManager.colorScheme)
    }
    
    private func startPomodoro() {
        onStart(workDuration * 60, shortBreakDuration * 60, longBreakDuration * 60, sessionsUntilLongBreak)
        isShowingSettings = false
    }
}

// MARK: - Theme Button Component
struct ThemeButton: View {
    let title: String
    let icon: String
    let isSelected: Bool
    let action: () -> Void
    
    var body: some View {
        Button(action: action) {
            VStack(spacing: 8) {
                Image(systemName: icon)
                    .font(.title2)
                    .foregroundColor(isSelected ? .white : .primary)
                
                Text(title)
                    .font(.caption)
                    .fontWeight(.medium)
                    .foregroundColor(isSelected ? .white : .primary)
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 12)
            .background(
                RoundedRectangle(cornerRadius: 10)
                    .fill(isSelected ? Color.blue : Color(.systemGray6))
            )
        }
        .buttonStyle(PlainButtonStyle())
    }
}
