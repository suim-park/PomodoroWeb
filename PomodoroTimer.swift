//
//  PomodoroTimer.swift
//  PomodoroTimer
//
//  Created by Suim Park on 8/17/25.
//

import Foundation
import UserNotifications

// MARK: - TaskItem 모델
struct TaskItem: Identifiable, Codable {
    let id: UUID
    var title: String
    var isDone: Bool = false
    
    init(title: String, isDone: Bool = false) {
        self.id = UUID()
        self.title = title
        self.isDone = isDone
    }
}

// MARK: - PomodoroTimer 클래스
class PomodoroTimer: ObservableObject {
    enum SessionType: String, Codable {
        case work = "Work"
        case shortBreak = "Short Break"
        case longBreak = "Long Break"
    }

    struct PomodoroSession: Codable, Identifiable {
        let id: UUID
        let date: Date
        let type: SessionType
        let duration: TimeInterval
        let task: TaskItem?
        
        init(date: Date, type: SessionType, duration: TimeInterval, task: TaskItem? = nil) {
            self.id = UUID()
            self.date = date
            self.type = type
            self.duration = duration
            self.task = task
        }
    }

    // MARK: - Published Properties
    @Published var isActive = false
    @Published var timeRemaining: TimeInterval = 0
    @Published var currentSessionType: SessionType = .work
    @Published var completedSessions = 0
    @Published var sessionCompletedAt: Date? = nil
    @Published var sessions: [PomodoroSession] = []
    @Published var isSessionComplete = false
    @Published var autoStartNext = false
    @Published var hasStartedSession = false
    @Published var currentCycle = 1

    // Task-related
    @Published var tasks: [TaskItem] = []
    @Published var currentTask: TaskItem? = nil
    var currentTaskTitle: String {
        currentTask?.title ?? ""
    }

    // MARK: - Session Durations
    @Published var workDuration: TimeInterval = 25 * 60
    @Published var shortBreakDuration: TimeInterval = 5 * 60
    @Published var longBreakDuration: TimeInterval = 15 * 60
    @Published var sessionsUntilLongBreak = 4

    // MARK: - Internal State
    private var timer: Timer?
    private var startTime: Date?
    private var sessionDuration: TimeInterval = 0
    private let notificationManager = NotificationManager.shared

    init() {
        timeRemaining = workDuration
    }

    // MARK: - Start Timer
    func startTimer() {
        guard !isActive else { return }

        startTime = Date()
        sessionDuration = getCurrentDuration()
        timeRemaining = sessionDuration
        hasStartedSession = true
        isSessionComplete = false

        timer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { _ in
            self.updateCountdown()
        }

        isActive = true
        print("Timer started for \(currentSessionType.rawValue) session")

        scheduleNotification(inSeconds: Int(sessionDuration), for: currentSessionType)
    }

    // MARK: - Pause Timer
    func pauseTimer() {
        timer?.invalidate()
        timer = nil
        isActive = false
        print("Timer paused")
        notificationManager.cancelAllNotifications()
    }

    // MARK: - Reset Timer
    func resetTimer() {
        pauseTimer()
        timeRemaining = getCurrentDuration()
        startTime = nil
        hasStartedSession = false
        isSessionComplete = false
        print("Timer reset")
    }

    // MARK: - Update Countdown
    private func updateCountdown() {
        guard let startTime = startTime else { return }

        let elapsed = Date().timeIntervalSince(startTime)
        let remaining = sessionDuration - elapsed
        timeRemaining = max(remaining, 0)

        if timeRemaining <= 0 {
            completeSession()
        }
    }

    // MARK: - Complete Session
    private func completeSession() {
        pauseTimer()
        timeRemaining = 0
        sessionCompletedAt = Date()
        isSessionComplete = true

        // 즉시 사운드와 햅틱 피드백 재생
        notificationManager.playCompletionSound()
        
        // 세션 저장 (PomodoroTimer 내부용)
        let session = PomodoroSession(
            date: startTime ?? Date(),
            type: currentSessionType,
            duration: sessionDuration,
            task: currentTask
        )
        sessions.append(session)
        
        // DataManager에는 따로 저장하지 않고, 필요시 sessions 배열을 사용
        print("Session completed: \(currentSessionType.rawValue)")

        if currentSessionType == .work {
            completedSessions += 1
        }

        // 자동 시작 기능
        if autoStartNext {
            DispatchQueue.main.asyncAfter(deadline: .now() + 3) {
                self.nextSession()
                self.startTimer()
            }
        }
    }

    // MARK: - Move to Next Session
    func nextSession() {
        switch currentSessionType {
        case .work:
            currentSessionType = (completedSessions % sessionsUntilLongBreak == 0) ? .longBreak : .shortBreak
        default:
            currentSessionType = .work
            if currentSessionType == .work {
                currentCycle += 1
            }
        }
        resetTimer()
        print("Next session: \(currentSessionType.rawValue)")
    }

    func skipToNext() {
        print("Session skipped")
        isSessionComplete = false
        nextSession()
    }

    // MARK: - Get Current Duration
    func getCurrentDuration() -> TimeInterval {
        switch currentSessionType {
        case .work: return workDuration
        case .shortBreak: return shortBreakDuration
        case .longBreak: return longBreakDuration
        }
    }
    
    // 현재 세션 타입 문자열 반환
    func getCurrentSessionType() -> String {
        return currentSessionType.rawValue
    }
    
    // 작업 시간인지 확인
    var isWorkTime: Bool {
        return currentSessionType == .work
    }

    // MARK: - Task Handling
    func addTask(title: String) {
        let trimmed = title.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }

        let newTask = TaskItem(title: trimmed)
        tasks.insert(newTask, at: 0)
        if currentTask == nil {
            currentTask = newTask
        }
        print("Task added: \(trimmed)")
    }

    func toggleTask(id: UUID) {
        guard let index = tasks.firstIndex(where: { $0.id == id }) else { return }
        tasks[index].isDone.toggle()
        print("Toggled task '\(tasks[index].title)' to \(tasks[index].isDone ? "done" : "not done")")
    }

    func removeTask(id: UUID) {
        if let taskToRemove = tasks.first(where: { $0.id == id }),
           currentTask?.id == taskToRemove.id {
            currentTask = tasks.first(where: { $0.id != id && !$0.isDone })
        }
        tasks.removeAll { $0.id == id }
        print("Removed task with ID: \(id)")
    }

    func setCurrentTask(to title: String) {
        guard let match = tasks.first(where: { $0.title == title }) else { return }
        currentTask = match
        print("Set current task to: \(title)")
    }

    func clearCurrentTask() {
        currentTask = nil
        print("Current task cleared")
    }
    
    // 설정 업데이트
    func configure(workDuration: Int, shortBreakDuration: Int, longBreakDuration: Int, sessionsUntilLongBreak: Int) {
        self.workDuration = TimeInterval(workDuration)
        self.shortBreakDuration = TimeInterval(shortBreakDuration)
        self.longBreakDuration = TimeInterval(longBreakDuration)
        self.sessionsUntilLongBreak = sessionsUntilLongBreak
        
        // 현재 타이머가 실행중이 아니라면 시간 업데이트
        if !isActive {
            timeRemaining = getCurrentDuration()
        }
    }
    
    // 자동 시작 토글
    func toggleAutoStart() {
        autoStartNext.toggle()
    }
    
    // 사이클 리셋
    func resetCycle() {
        resetTimer()
        completedSessions = 0
        currentCycle = 1
        currentSessionType = .work
        timeRemaining = workDuration
        isSessionComplete = false
    }
    
    // 알림 스케줄링
    private func scheduleNotification(inSeconds seconds: Int, for sessionType: SessionType) {
        let title: String
        let body: String
        
        switch sessionType {
        case .work:
            title = "Work Session Complete!"
            body = "Time for a break. Great job!"
        case .shortBreak:
            title = "Break Time Over!"
            body = "Ready to get back to work?"
        case .longBreak:
            title = "Long Break Complete!"
            body = "Refreshed and ready for the next work session?"
        }
        
        notificationManager.scheduleNotification(
            title: title,
            body: body,
            timeInterval: TimeInterval(seconds)
        )
    }

    // MARK: - Preview Helpers
    static func example() -> PomodoroTimer {
        let timer = PomodoroTimer()
        timer.tasks = [
            TaskItem(title: "Complete iOS app"),
            TaskItem(title: "Review code", isDone: true),
            TaskItem(title: "Write documentation")
        ]
        timer.currentTask = timer.tasks.first
        return timer
    }
}
