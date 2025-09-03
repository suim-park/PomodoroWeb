//
//  PomodoroData.swift
//  PomodoroTimer
//
//  Created by Suim Park on 8/17/25.
//

import Foundation
import SwiftUI

struct PomodoroSession: Codable, Identifiable {
    let id: UUID
    let date: Date
    let type: SessionType
    let duration: Int // in seconds
    
    init(date: Date, type: SessionType, duration: Int) {
        self.id = UUID()
        self.date = date
        self.type = type
        self.duration = duration
    }
    
    enum SessionType: String, Codable {
        case work = "work"
        case shortBreak = "shortBreak"
        case longBreak = "longBreak"
    }
}

class PomodoroDataManager: ObservableObject {
    @Published var sessions: [PomodoroSession] = []
    
    private let userDefaults = UserDefaults.standard
    private let sessionsKey = "pomodoroSessions"
    
    init() {
        loadSessions()
    }
    
    func addSession(_ session: PomodoroSession) {
        sessions.append(session)
        saveSessions()
    }
    
    func getSessionsForWeek(weekOffset: Int = 0) -> [String: [PomodoroSession]] {
        let calendar = Calendar.current
        let today = Date()
        
        // Calculate the target week based on offset
        let targetWeek = calendar.date(byAdding: .weekOfYear, value: weekOffset, to: today) ?? today
        
        // Get start of week (Sunday)
        let weekday = calendar.component(.weekday, from: targetWeek)
        let startOfWeek = calendar.date(byAdding: .day, value: -(weekday - 1), to: targetWeek) ?? targetWeek
        let endOfWeek = calendar.date(byAdding: .day, value: 6, to: startOfWeek) ?? targetWeek
        
        var weekSessions: [String: [PomodoroSession]] = [:]
        let weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
        
        // Initialize all days with empty arrays
        for day in weekdays {
            weekSessions[day] = []
        }
        
        // Filter sessions for the target week and group by day
        let weekFilteredSessions = sessions.filter { session in
            return session.date >= startOfWeek && session.date <= endOfWeek
        }
        
        for session in weekFilteredSessions {
            let dayOfWeek = calendar.component(.weekday, from: session.date) - 1
            let dayName = weekdays[dayOfWeek]
            weekSessions[dayName]?.append(session)
        }
        
        return weekSessions
    }
    
    func getWorkSessionsCount(for day: String, weekOffset: Int = 0) -> Int {
        let weekSessions = getSessionsForWeek(weekOffset: weekOffset)
        return weekSessions[day]?.filter { $0.type == .work }.count ?? 0
    }
    
    func getTotalWorkTime(for day: String, weekOffset: Int = 0) -> Int {
        let weekSessions = getSessionsForWeek(weekOffset: weekOffset)
        return weekSessions[day]?.filter { $0.type == .work }.reduce(0) { $0 + $1.duration } ?? 0
    }
    
    // Get sessions for a specific date (for calendar view)
    func getSessionsForDate(_ date: Date) -> [PomodoroSession] {
        let calendar = Calendar.current
        return sessions.filter { session in
            calendar.isDate(session.date, inSameDayAs: date)
        }
    }
    
    // Get work minutes for a specific date (for calendar view)
    func getWorkMinutes(for date: Date) -> Int {
        let sessions = getSessionsForDate(date)
        let workTime = sessions.filter { $0.type == .work }.reduce(0) { $0 + $1.duration }
        return workTime / 60
    }
    
    private func saveSessions() {
        let encoder = JSONEncoder()
        if let encoded = try? encoder.encode(sessions) {
            userDefaults.set(encoded, forKey: sessionsKey)
        }
    }
    
    private func loadSessions() {
        if let data = userDefaults.data(forKey: sessionsKey),
           let decoded = try? JSONDecoder().decode([PomodoroSession].self, from: data) {
            sessions = decoded
        }
    }
}

// MARK: - Extensions for UI
extension PomodoroSession.SessionType {
    var displayName: String {
        switch self {
        case .work:
            return "Work"
        case .shortBreak:
            return "Short Break"
        case .longBreak:
            return "Long Break"
        }
    }
    
    var color: Color {
        switch self {
        case .work:
            return .red
        case .shortBreak:
            return .green
        case .longBreak:
            return .blue
        }
    }
    
    var iconName: String {
        switch self {
        case .work:
            return "briefcase.fill"
        case .shortBreak:
            return "cup.and.saucer.fill"
        case .longBreak:
            return "bed.double.fill"
        }
    }
}
