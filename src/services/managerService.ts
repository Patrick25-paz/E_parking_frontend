import { apiClient } from '../api/axiosConfig'

export type ManagerDashboardSummary = {
    totalSubscribers: number
    activeSubscribers: number
    todayParkingCount: number
    todayRevenue: number
    alerts: { mismatchCount: number }
}

export type ManagerSubscriberListItem = {
    userId: string
    subscriberProfileId: string
    name: string
    email: string
    phoneNumber: string
    plateNumber: string
    subscriptionStart: string
    subscriptionEnd: string
    isActive: boolean
    status: 'ACTIVE' | 'EXPIRED' | 'INACTIVE'
}

export type CreateMonthlySubscriberInput = {
    name: string
    email: string
    phoneNumber: string
    plateNumber: string
    subscriptionStart: string
    subscriptionEnd: string
    password: string
}

export type TodayReport = {
    from: string
    to: string
    summary: {
        todayParkingCount: number
        todayRevenue: number
        mismatchCount: number
    }
    events: Array<{
        id: string
        plateNumber: string
        phoneNumber: string | null
        entryTime: string
        exitTime: string | null
        paymentStatus: 'PAID' | 'UNPAID' | 'SUBSCRIPTION'
        amount: number
        createdAt: string
    }>
}

export async function getDashboardSummary(): Promise<ManagerDashboardSummary> {
    const response = await apiClient.get<ManagerDashboardSummary>('/manager/dashboard')
    return response.data
}

export async function listSubscribers(): Promise<ManagerSubscriberListItem[]> {
    const response = await apiClient.get<ManagerSubscriberListItem[]>('/manager/subscribers')
    return response.data
}

export async function createMonthlySubscriber(input: CreateMonthlySubscriberInput): Promise<unknown> {
    const response = await apiClient.post('/manager/subscribers', input)
    return response.data
}

export async function getTodayReport(): Promise<TodayReport> {
    const response = await apiClient.get<TodayReport>('/manager/reports/today')
    return response.data
}

export type SubscriptionReportItem = {
    userId: string
    name: string
    email: string
    phoneNumber: string
    plateNumber: string
    subscriptionStart: string
    subscriptionEnd: string
    isActive: boolean
    status: 'ACTIVE' | 'EXPIRED' | 'INACTIVE'
}

export async function getSubscriptionsReport(year: number, month: number | null): Promise<SubscriptionReportItem[]> {
    const params: Record<string, string> = { year: String(year) }
    if (month !== null) params.month = String(month)
    const response = await apiClient.get<SubscriptionReportItem[]>('/manager/reports/subscriptions', { params })
    return response.data
}

export type CompletedPaymentItem = {
    transactionId: string
    customerName: string | null
    amount: number
    paidAt: string
    plateNumber: string
    phoneNumber: string | null
    entryTime: string
}

export type CompletedPaymentsReport = {
    from: string
    to: string
    summary: {
        totalTransactions: number
        totalAmount: number
    }
    items: CompletedPaymentItem[]
}

export async function getCompletedPaymentsReport(year: number, month: number | null): Promise<CompletedPaymentsReport> {
    const params: Record<string, string> = { year: String(year) }
    if (month !== null) params.month = String(month)
    const response = await apiClient.get<CompletedPaymentsReport>('/manager/reports/payments', { params })
    return response.data
}

// ── Subscription Renewal via MoMo ────────────────────────────────────────────

export type RenewalInitiateResult = {
    parkingEventId: string
    transactionId: string
    referenceId: string
    status: 'PENDING'
}

export type RenewalConfirmResult = {
    status: 'SUCCESS' | 'FAILED' | 'PENDING'
    subscriptionId?: string
}

/** Phase 1 — send MoMo push to subscriber's phone */
export async function initiateRenewalPayment(
    plateNumber: string,
    phoneNumber: string,
    amount: number
): Promise<RenewalInitiateResult> {
    const response = await apiClient.post<RenewalInitiateResult>('/guard/momo/initiate', {
        plateNumber,
        phoneNumber,
        amount,
    })
    return response.data
}

/**
 * Phase 2 — confirm payment AND create MonthlySubscription record.
 * Calls the manager-specific endpoint that handles both.
 */
export async function confirmRenewal(input: {
    transactionId: string
    subscriberProfileId: string
    startDate: string   // ISO date string
    endDate: string     // ISO date string
}): Promise<RenewalConfirmResult> {
    const response = await apiClient.post<RenewalConfirmResult>('/manager/subscriptions/renewal-confirm', input)
    return response.data
}
