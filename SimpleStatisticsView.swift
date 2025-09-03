//
//  SimpleStatisticsView.swift
//  PomodoroTimer
//
//  Created by Suim Park on 8/27/25.
//

import SwiftUI

struct SimpleStatisticsView: View {
    let sessions: [PomodoroTimer.PomodoroSession]
    @Binding var isPresented: Bool
    @Environment(\.colorScheme) var colorScheme
    @EnvironmentObject var colorSchemeManager: ColorSchemeManager
    
    var body: some View {
        NavigationView {
            ScrollView {
                VStack(spacing: 20) {
                    // 전체 통계
                    overallStatsView
                    
                    // 최근 세션들
                    recentSessionsView
                    
                    // 일별 통계 (최근 7일)
                    weeklyStatsView
                    
                    Spacer(minLength: 50)
                }
                .padding()
            }
            .background(colorScheme == .dark ? Color.black : Color(.systemGroupedBackground))
            .navigationTitle("Statistics")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button("Close") {
                        isPresented = false
                    }
                    .font(.subheadline)
                    .foregroundColor(.blue)
                }
            }
        }
        .preferredColorScheme(colorSchemeManager.colorScheme)
    }
    
    private var overallStatsView: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Overall Statistics")
                .font(.headline)
                .fontWeight(.bold)
                .foregroundColor(.primary)
            
            HStack(spacing: 20) {
                StatCard(
                    title: "Total Sessions",
                    value: "\(totalSessions)",
                    color: .blue
                )
                
                StatCard(
                    title: "Work Sessions",
                    value: "\(workSessions)",
                    color: .red
                )
            }
            
            HStack(spacing: 20) {
                StatCard(
                    title: "Total Time",
                    value: formatTotalTime(totalWorkTime),
                    color: .green
                )
                
                StatCard(
                    title: "Average Session",
                    value: formatTime(averageSessionTime),
                    color: .orange
                )
            }
        }
        .padding()
        .background(
            RoundedRectangle(cornerRadius: 12)
                .fill(colorScheme == .dark ? Color(.systemGray6) : Color(.systemGray6))
        )
    }
    
    private var recentSessionsView: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Recent Sessions")
                .font(.headline)
                .fontWeight(.bold)
                .foregroundColor(.primary)
            
            if recentSessions.isEmpty {
                Text("No sessions recorded yet")
                    .foregroundColor(.secondary)
                    .padding(.vertical, 20)
            } else {
                VStack(spacing: 8) {
                    ForEach(recentSessions.prefix(5), id: \.id) { session in
                        SessionRowView(session: session)
                    }
                }
            }
        }
        .padding()
        .background(
            RoundedRectangle(cornerRadius: 12)
                .fill(colorScheme == .dark ? Color(.systemGray6) : Color(.systemGray6))
        )
    }
    
    private var weeklyStatsView: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("This Week")
                .font(.headline)
                .fontWeight(.bold)
                .foregroundColor(.primary)
            
            VStack(spacing: 8) {
                ForEach(last7Days, id: \.self) { date in
                    DayStatView(
                        date: date,
                        sessions: getSessionsForDate(date),
                        colorScheme: colorScheme
                    )
                }
            }
        }
        .padding()
        .background(
            RoundedRectangle(cornerRadius: 12)
                .fill(colorScheme == .dark ? Color(.systemGray6) : Color(.systemGray6))
        )
    }
    
    // MARK: - Computed Properties
    private var totalSessions: Int {
        sessions.count
    }
    
    private var workSessions: Int {
        sessions.filter { $0.type == .work }.count
    }
    
    private var totalWorkTime: TimeInterval {
        sessions.filter { $0.type == .work }.reduce(0) { $0 + $1.duration }
    }
    
    private var averageSessionTime: TimeInterval {
        let workSessions = sessions.filter { $0.type == .work }
        guard !workSessions.isEmpty else { return 0 }
        return workSessions.reduce(0) { $0 + $1.duration } / TimeInterval(workSessions.count)
    }
    
    private var recentSessions: [PomodoroTimer.PomodoroSession] {
        sessions.sorted { $0.date > $1.date }
    }
    
    private var last7Days: [Date] {
        let calendar = Calendar.current
        let today = Date()
        return (0..<7).compactMap { days in
            calendar.date(byAdding: .day, value: -days, to: today)
        }
    }
    
    // MARK: - Helper Methods
    private func getSessionsForDate(_ date: Date) -> [PomodoroTimer.PomodoroSession] {
        let calendar = Calendar.current
        return sessions.filter { session in
            calendar.isDate(session.date, inSameDayAs: date)
        }
    }
    
    private func formatTime(_ seconds: TimeInterval) -> String {
        let minutes = Int(seconds) / 60
        return "\(minutes)m"
    }
    
    private func formatTotalTime(_ seconds: TimeInterval) -> String {
        let hours = Int(seconds) / 3600
        let minutes = (Int(seconds) % 3600) / 60
        
        if hours > 0 {
            return "\(hours)h \(minutes)m"
        } else {
            return "\(minutes)m"
        }
    }
}

// MARK: - Supporting Views
struct StatCard: View {
    let title: String
    let value: String
    let color: Color
    
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(value)
                .font(.title2)
                .fontWeight(.bold)
                .foregroundColor(color)
            Text(title)
                .font(.caption)
                .foregroundColor(.secondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(12)
        .background(
            RoundedRectangle(cornerRadius: 8)
                .fill(color.opacity(0.1))
        )
    }
}

struct SessionRowView: View {
    let session: PomodoroTimer.PomodoroSession
    @Environment(\.colorScheme) var colorScheme
    
    var body: some View {
        HStack(spacing: 12) {
            // Session type icon
            Image(systemName: sessionTypeIcon)
                .font(.title3)
                .foregroundColor(sessionTypeColor)
                .frame(width: 24)
            
            VStack(alignment: .leading, spacing: 2) {
                Text(session.type.rawValue)
                    .font(.body)
                    .fontWeight(.medium)
                    .foregroundColor(.primary)
                
                if let task = session.task {
                    Text(task.title)
                        .font(.caption)
                        .foregroundColor(.secondary)
                        .lineLimit(1)
                }
            }
            
            Spacer()
            
            VStack(alignment: .trailing, spacing: 2) {
                Text(formatTime(session.date))
                    .font(.caption)
                    .foregroundColor(.primary)
                
                Text(formatDuration(session.duration))
                    .font(.caption2)
                    .foregroundColor(.secondary)
            }
        }
        .padding(.horizontal, 8)
        .padding(.vertical, 6)
        .background(
            RoundedRectangle(cornerRadius: 6)
                .fill(colorScheme == .dark ? Color(.systemGray5) : Color(.systemGray5).opacity(0.3))
        )
    }
    
    private var sessionTypeIcon: String {
        switch session.type {
        case .work: return "briefcase.fill"
        case .shortBreak: return "cup.and.saucer.fill"
        case .longBreak: return "bed.double.fill"
        }
    }
    
    private var sessionTypeColor: Color {
        switch session.type {
        case .work: return .red
        case .shortBreak: return .green
        case .longBreak: return .blue
        }
    }
    
    private func formatTime(_ date: Date) -> String {
        let formatter = DateFormatter()
        formatter.timeStyle = .short
        return formatter.string(from: date)
    }
    
    private func formatDuration(_ seconds: TimeInterval) -> String {
        let minutes = Int(seconds) / 60
        return "\(minutes)min"
    }
}

struct DayStatView: View {
    let date: Date
    let sessions: [PomodoroTimer.PomodoroSession]
    let colorScheme: ColorScheme
    
    var body: some View {
        HStack {
            Text(formatDay(date))
                .font(.body)
                .frame(width: 80, alignment: .leading)
                .foregroundColor(.primary)
            
            Spacer()
            
            Text("\(workSessionsCount) sessions")
                .font(.body)
                .foregroundColor(.primary)
            
            Text("•")
                .foregroundColor(.secondary)
            
            Text(formatWorkTime(totalWorkTime))
                .font(.body)
                .foregroundColor(.secondary)
            
            // Activity indicator
            Circle()
                .fill(workSessionsCount > 0 ? Color.green : Color.gray.opacity(0.3))
                .frame(width: 8, height: 8)
        }
        .padding(.vertical, 4)
    }
    
    private var workSessionsCount: Int {
        sessions.filter { $0.type == .work }.count
    }
    
    private var totalWorkTime: TimeInterval {
        sessions.filter { $0.type == .work }.reduce(0) { $0 + $1.duration }
    }
    
    private func formatDay(_ date: Date) -> String {
        let formatter = DateFormatter()
        formatter.dateFormat = "E, MMM d"
        return formatter.string(from: date)
    }
    
    private func formatWorkTime(_ seconds: TimeInterval) -> String {
        let minutes = Int(seconds) / 60
        return "\(minutes)m"
    }
}
