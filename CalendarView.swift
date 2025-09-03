//
//  CalendarView.swift
//  PomodoroTimer
//
//  Created by Suim Park on 8/17/25.
//

import SwiftUI

struct CalendarView: View {
    @ObservedObject var dataManager: PomodoroDataManager
    @State private var selectedDate = Date()
    @State private var currentMonth = Date()
    @State private var showingDatePicker = false
    @Environment(\.colorScheme) var colorScheme
    
    private let calendar = Calendar.current
    private let dateFormatter: DateFormatter = {
        let formatter = DateFormatter()
        formatter.dateFormat = "MMM yyyy"
        return formatter
    }()
    
    var body: some View {
        ZStack {
            // Main calendar view
            VStack(spacing: 0) {
                // Fixed month navigation at top
                monthNavigationView
                    .padding()
                    .background(colorScheme == .dark ? Color.black : Color(.systemGroupedBackground))
                
                // Scrollable content
                ScrollView {
                    VStack(spacing: 20) {
                        // Calendar grid
                        calendarGridView
                        
                        // Selected date details
                        selectedDateDetailsView
                    }
                    .padding()
                }
                .background(colorScheme == .dark ? Color.black : Color(.systemGroupedBackground))
            }
            .blur(radius: showingDatePicker ? 3 : 0)
            .disabled(showingDatePicker)
            
            // Popup overlay
            if showingDatePicker {
                Color.black.opacity(0.4)
                    .ignoresSafeArea()
                    .onTapGesture {
                        withAnimation(.easeInOut(duration: 0.3)) {
                            showingDatePicker = false
                        }
                    }
                
                MonthYearPickerPopup(
                    selectedDate: $currentMonth,
                    isPresented: $showingDatePicker
                )
                .transition(.asymmetric(
                    insertion: .scale(scale: 0.8).combined(with: .opacity),
                    removal: .scale(scale: 0.8).combined(with: .opacity)
                ))
            }
        }
        .animation(.easeInOut(duration: 0.3), value: showingDatePicker)
    }
    
    private var monthNavigationView: some View {
        VStack(spacing: 8) {
            HStack {
                Button(action: previousMonth) {
                    Image(systemName: "chevron.left")
                        .font(.title2)
                        .foregroundColor(.blue)
                }
                
                Spacer()
                
                // Clickable month/year display
                Button(action: {
                    withAnimation(.easeInOut(duration: 0.3)) {
                        showingDatePicker = true
                    }
                }) {
                    HStack(spacing: 4) {
                        Text(dateFormatter.string(from: currentMonth))
                            .font(.title2)
                            .fontWeight(.semibold)
                            .foregroundColor(.primary)
                        
                        Image(systemName: "chevron.down")
                            .font(.caption)
                            .foregroundColor(.blue)
                    }
                }
                
                Spacer()
                
                Button(action: nextMonth) {
                    Image(systemName: "chevron.right")
                        .font(.title2)
                        .foregroundColor(.blue)
                }
            }
            .padding(.horizontal)
            
            // Today button (only show if not current month)
            if !isCurrentMonth {
                Button(action: goToToday) {
                    HStack(spacing: 4) {
                        Image(systemName: "calendar.circle.fill")
                            .font(.caption)
                        Text("Today")
                            .font(.caption)
                            .fontWeight(.medium)
                    }
                    .foregroundColor(.blue)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 4)
                    .background(Color.blue.opacity(0.1))
                    .cornerRadius(12)
                }
            }
        }
    }
    
    private var calendarGridView: some View {
        VStack(spacing: 0) {
            weekdayHeadersView
            
            LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 7), spacing: 8) {
                ForEach(getDaysInMonth(), id: \.self) { date in
                    if let date = date {
                        CalendarDayCell(
                            date: date,
                            isSelected: calendar.isDate(date, inSameDayAs: selectedDate),
                            workMinutes: getWorkMinutes(for: date),
                            isCurrentMonth: calendar.isDate(date, equalTo: currentMonth, toGranularity: .month),
                            colorScheme: colorScheme
                        )
                        .onTapGesture {
                            selectedDate = date
                        }
                    } else {
                        Rectangle()
                            .fill(Color.clear)
                            .frame(height: 40)
                    }
                }
            }
        }
    }
    
    private var weekdayHeadersView: some View {
        HStack {
            ForEach(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], id: \.self) { weekday in
                Text(weekday)
                    .font(.caption)
                    .fontWeight(.semibold)
                    .foregroundColor(.secondary)
                    .frame(maxWidth: .infinity)
            }
        }
        .padding(.bottom, 8)
    }
    
    private var selectedDateDetailsView: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Details for \(formatSelectedDate())")
                .font(.subheadline)
                .fontWeight(.bold)
                .foregroundColor(.primary)
            
            let sessions = getSessionsForDate(selectedDate)
            let workSessions = sessions.filter { $0.type == .work }
            let totalWorkTime = workSessions.reduce(0) { $0 + $1.duration }
            
            HStack {
                VStack(alignment: .leading) {
                    Text("\(workSessions.count)")
                        .font(.title2)
                        .fontWeight(.bold)
                        .foregroundColor(.red)
                    Text("Work Sessions")
                        .font(.caption)
                        .foregroundColor(.secondary)
                }
                
                Spacer()
                
                VStack(alignment: .trailing) {
                    Text(formatTime(totalWorkTime))
                        .font(.title2)
                        .fontWeight(.bold)
                        .foregroundColor(.blue)
                    Text("Total Time")
                        .font(.caption)
                        .foregroundColor(.secondary)
                }
            }
            
            if !sessions.isEmpty {
                Text("Sessions:")
                    .font(.subheadline)
                    .fontWeight(.semibold)
                    .foregroundColor(.primary)
                
                if sessions.count > 5 {
                    ScrollView {
                        LazyVStack(spacing: 4) {
                            ForEach(sessions, id: \.date) { session in
                                sessionRowView(session: session)
                            }
                        }
                    }
                    .frame(maxHeight: 150)
                } else {
                    VStack(spacing: 4) {
                        ForEach(sessions, id: \.date) { session in
                            sessionRowView(session: session)
                        }
                    }
                }
            }
        }
        .padding()
        .background(
            RoundedRectangle(cornerRadius: 12)
                .fill(colorScheme == .dark ? Color(.systemGray5) : Color(.systemGray6))
        )
    }
    
    private func sessionRowView(session: PomodoroSession) -> some View {
        HStack {
            Text(formatTime(session.date, style: .short))
                .font(.caption)
                .foregroundColor(.primary)
            Text("-")
                .font(.caption)
                .foregroundColor(.secondary)
            Text(session.type.displayName)
                .font(.caption)
                .foregroundColor(session.type.color)
            Spacer()
            Text(formatDuration(session.duration))
                .font(.caption)
                .foregroundColor(.secondary)
        }
        .padding(.vertical, 2)
    }
    
    // MARK: - Helper Methods
    
    private func getDaysInMonth() -> [Date?] {
        guard let monthInterval = calendar.dateInterval(of: .month, for: currentMonth),
              let monthFirstWeek = calendar.dateInterval(of: .weekOfYear, for: monthInterval.start) else {
            return []
        }
        
        let monthLastDay = calendar.date(byAdding: .day, value: -1, to: monthInterval.end)!
        guard let monthLastWeek = calendar.dateInterval(of: .weekOfYear, for: monthLastDay) else {
            return []
        }
        
        var days: [Date?] = []
        var currentDate = monthFirstWeek.start
        
        while currentDate < monthLastWeek.end {
            if calendar.isDate(currentDate, equalTo: currentMonth, toGranularity: .month) {
                days.append(currentDate)
            } else {
                days.append(nil)
            }
            currentDate = calendar.date(byAdding: .day, value: 1, to: currentDate)!
        }
        
        return days
    }
    
    private func getWorkMinutes(for date: Date) -> Int {
        let sessions = getSessionsForDate(date)
        let workTime = sessions.filter { $0.type == .work }.reduce(0) { $0 + $1.duration }
        return workTime / 60
    }
    
    private func getSessionsForDate(_ date: Date) -> [PomodoroSession] {
        return dataManager.sessions.filter { session in
            calendar.isDate(session.date, inSameDayAs: date)
        }
    }
    
    private func previousMonth() {
        currentMonth = calendar.date(byAdding: .month, value: -1, to: currentMonth) ?? currentMonth
    }
    
    private func nextMonth() {
        currentMonth = calendar.date(byAdding: .month, value: 1, to: currentMonth) ?? currentMonth
    }
    
    // Check if current month is being displayed
    private var isCurrentMonth: Bool {
        let calendar = Calendar.current
        let today = Date()
        return calendar.isDate(currentMonth, equalTo: today, toGranularity: .month)
    }
    
    // Go to today's month and select today
    private func goToToday() {
        let today = Date()
        withAnimation(.easeInOut(duration: 0.3)) {
            currentMonth = today
            selectedDate = today
        }
    }
    
    private func formatSelectedDate() -> String {
        let formatter = DateFormatter()
        formatter.dateFormat = "EEEE, MMM d, yyyy"
        return formatter.string(from: selectedDate)
    }
    
    private func formatTime(_ date: Date, style: DateFormatter.Style) -> String {
        let formatter = DateFormatter()
        formatter.timeStyle = style
        return formatter.string(from: date)
    }
    
    private func formatTime(_ seconds: Int) -> String {
        let hours = seconds / 3600
        let minutes = (seconds % 3600) / 60
        
        if hours > 0 {
            return "\(hours)h \(minutes)m"
        } else {
            return "\(minutes)m"
        }
    }
    
    private func formatDuration(_ seconds: Int) -> String {
        let minutes = seconds / 60
        return "\(minutes)min"
    }
}

// MARK: - Popup Month/Year Picker
struct MonthYearPickerPopup: View {
    @Binding var selectedDate: Date
    @Binding var isPresented: Bool
    @State private var selectedYear: Int
    @State private var selectedMonth: Int
    @Environment(\.colorScheme) var colorScheme
    
    private let months = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ]
    
    private let years: [Int] = {
        let currentYear = Calendar.current.component(.year, from: Date())
        return Array((currentYear - 10)...(currentYear + 10))
    }()
    
    init(selectedDate: Binding<Date>, isPresented: Binding<Bool>) {
        self._selectedDate = selectedDate
        self._isPresented = isPresented
        
        let calendar = Calendar.current
        let components = calendar.dateComponents([.year, .month], from: selectedDate.wrappedValue)
        self._selectedYear = State(initialValue: components.year ?? calendar.component(.year, from: Date()))
        self._selectedMonth = State(initialValue: components.month ?? calendar.component(.month, from: Date()))
    }
    
    var body: some View {
        VStack(spacing: 20) {
            // Header
            HStack {
                Text("Select Month & Year")
                    .font(.headline)
                    .fontWeight(.bold)
                    .foregroundColor(.primary)
                
                Spacer()
                
                Button(action: {
                    withAnimation(.easeInOut(duration: 0.3)) {
                        isPresented = false
                    }
                }) {
                    Image(systemName: "xmark.circle.fill")
                        .font(.title2)
                        .foregroundColor(.secondary)
                }
            }
            
            // Pickers
            HStack(spacing: 15) {
                // Month Picker
                VStack(spacing: 8) {
                    Text("Month")
                        .font(.subheadline)
                        .fontWeight(.medium)
                        .foregroundColor(.secondary)
                    
                    Picker("Month", selection: $selectedMonth) {
                        ForEach(1...12, id: \.self) { month in
                            Text(months[month - 1])
                                .tag(month)
                        }
                    }
                    .pickerStyle(.wheel)
                    .frame(width: 120, height: 120)
                }
                
                // Year Picker
                VStack(spacing: 8) {
                    Text("Year")
                        .font(.subheadline)
                        .fontWeight(.medium)
                        .foregroundColor(.secondary)
                    
                    Picker("Year", selection: $selectedYear) {
                        ForEach(years, id: \.self) { year in
                            Text(String(year))
                                .tag(year)
                        }
                    }
                    .pickerStyle(.wheel)
                    .frame(width: 80, height: 120)
                    .environment(\.locale, Locale(identifier: "en_US_POSIX"))
                }
            }
            
            // Action buttons
            HStack(spacing: 12) {
                Button("Cancel") {
                    withAnimation(.easeInOut(duration: 0.3)) {
                        isPresented = false
                    }
                }
                .font(.subheadline)
                .foregroundColor(.secondary)
                .frame(width: 80, height: 36)
                .background(Color(.systemGray5))
                .cornerRadius(8)
                
                Button("Done") {
                    let calendar = Calendar.current
                    let components = DateComponents(year: selectedYear, month: selectedMonth, day: 1)
                    if let newDate = calendar.date(from: components) {
                        selectedDate = newDate
                    }
                    withAnimation(.easeInOut(duration: 0.3)) {
                        isPresented = false
                    }
                }
                .font(.subheadline)
                .fontWeight(.semibold)
                .foregroundColor(.white)
                .frame(width: 80, height: 36)
                .background(Color.blue)
                .cornerRadius(8)
            }
        }
        .padding(20)
        .background(
            RoundedRectangle(cornerRadius: 20)
                .fill(colorScheme == .dark ? Color(.systemGray6) : Color(.systemBackground))
                .shadow(
                    color: Color.black.opacity(0.3),
                    radius: 20,
                    x: 0,
                    y: 10
                )
        )
        .frame(width: 280)
    }
}

struct CalendarDayCell: View {
    let date: Date
    let isSelected: Bool
    let workMinutes: Int
    let isCurrentMonth: Bool
    let colorScheme: ColorScheme
    
    private var dayNumber: String {
        let formatter = DateFormatter()
        formatter.dateFormat = "d"
        return formatter.string(from: date)
    }
    
    private var activityLevel: Double {
        return min(Double(workMinutes) / 240.0, 1.0)
    }
    
    var body: some View {
        ZStack {
            // Selection background
            if isSelected {
                Circle()
                    .fill(selectionBackgroundColor)
                    .overlay(
                        Circle()
                            .stroke(selectionBorderColor, lineWidth: 2)
                    )
            }
            
            // Day number (perfectly centered)
            Text(dayNumber)
                .font(.system(size: 14, weight: isSelected ? .bold : .regular))
                .foregroundColor(textColor)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            
            // Activity indicator (bottom)
            VStack {
                Spacer()
                if workMinutes > 0 {
                    Rectangle()
                        .fill(activityColor)
                        .frame(width: 16, height: 3)
                        .cornerRadius(1.5)
                }
            }
            .padding(.bottom, 6)
        }
        .frame(width: 40, height: 40)
        .contentShape(Circle())
    }
    
    private var textColor: Color {
        if !isCurrentMonth {
            return .secondary
        } else if isSelected {
            return colorScheme == .dark ? .white : .black
        } else {
            return .primary
        }
    }
    
    private var activityColor: Color {
        let baseOpacity = 0.3 + activityLevel * 0.7
        return Color.red.opacity(baseOpacity)
    }
    
    private var selectionBackgroundColor: Color {
        return colorScheme == .dark
            ? Color.blue.opacity(0.3)
            : Color.blue.opacity(0.2)
    }
    
    private var selectionBorderColor: Color {
        return .blue
    }
}
