import type { AuthUser } from './types'

export type ManagerDashboardSummary = {
    totalSubscribers: number
    activeSubscribers: number
    todayParkingCount: number
    todayRevenue: number
    alerts: { mismatchCount: number }
}

export type SubscriberProfile = {
    userId: string
    plateNumber: string
    subscriptionStart: string
    subscriptionEnd: string
    isActive: boolean
    totalPaid: number
}

export type MockSubscriber = {
    user: AuthUser
    profile: SubscriberProfile
}

const today = new Date()
const iso = (d: Date) => d.toISOString()

const activeStart = new Date(today)
activeStart.setDate(activeStart.getDate() - 10)
const activeEnd = new Date(today)
activeEnd.setDate(activeEnd.getDate() + 20)

const expiredStart = new Date(today)
expiredStart.setDate(expiredStart.getDate() - 40)
const expiredEnd = new Date(today)
expiredEnd.setDate(expiredEnd.getDate() - 5)

export const mockUsers: Record<string, { user: AuthUser; password: string }> = {
    manager: {
        user: {
            id: 'u-manager-1',
            name: 'Main Manager',
            email: 'manager@eparking.test',
            role: 'MANAGER',
            phoneNumber: '+233000000001',
        },
        password: 'Manager@123',
    },
    guard: {
        user: {
            id: 'u-guard-1',
            name: 'Front Gate Guard',
            email: 'guard@eparking.test',
            role: 'GUARD',
            phoneNumber: '+233000000002',
        },
        password: 'Guard@123',
    },
    subscriberActive: {
        user: {
            id: 'u-sub-1',
            name: 'Active Subscriber',
            email: 'subscriber.active@eparking.test',
            role: 'SUBSCRIBER',
            phoneNumber: '+233000000003',
        },
        password: 'Subscriber@123',
    },
}

export const mockSubscribers: MockSubscriber[] = [
    {
        user: mockUsers.subscriberActive.user,
        profile: {
            userId: mockUsers.subscriberActive.user.id,
            plateNumber: 'GT-1234-24',
            subscriptionStart: iso(activeStart),
            subscriptionEnd: iso(activeEnd),
            isActive: true,
            totalPaid: 50,
        },
    },
    {
        user: {
            id: 'u-sub-2',
            name: 'Expired Subscriber',
            email: 'subscriber.expired@eparking.test',
            role: 'SUBSCRIBER',
            phoneNumber: '+233000000004',
        },
        profile: {
            userId: 'u-sub-2',
            plateNumber: 'GT-5678-24',
            subscriptionStart: iso(expiredStart),
            subscriptionEnd: iso(expiredEnd),
            isActive: true,
            totalPaid: 20,
        },
    },
]

export const mockDashboard: ManagerDashboardSummary = {
    totalSubscribers: mockSubscribers.length,
    activeSubscribers: mockSubscribers.filter((s) => {
        const now = Date.now()
        return (
            s.profile.isActive &&
            new Date(s.profile.subscriptionStart).getTime() <= now &&
            new Date(s.profile.subscriptionEnd).getTime() >= now
        )
    }).length,
    todayParkingCount: 3,
    todayRevenue: 10,
    alerts: { mismatchCount: 1 },
}
