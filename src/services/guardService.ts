import { apiClient } from '../api/axiosConfig'

export type GuardCheckResult =
    | {
        status: 'SUBSCRIPTION_ACTIVE'
        subscriber: { userId: string; name: string; phoneNumber: string; plateNumber: string }
    }
    | { status: 'NOT_FOUND' }
    | { status: 'SUBSCRIPTION_INACTIVE'; reason: 'EXPIRED' | 'DISABLED' }

export type InitiatePaymentResult = {
    parkingEventId: string
    transactionId: string
    referenceId: string
    status: 'PENDING'
}

export type ConfirmPaymentResult = {
    status: 'SUCCESS' | 'FAILED' | 'PENDING'
}

export async function getTodayStats(): Promise<{ todayCount: number; todayRevenue: number }> {
    const [countRes, revenueRes] = await Promise.all([
        apiClient.get<{ todayCount: number }>('/guard/today/count'),
        apiClient.get<{ todayRevenue: number }>('/guard/today/revenue'),
    ])
    return { todayCount: countRes.data.todayCount, todayRevenue: revenueRes.data.todayRevenue }
}

export async function checkSubscriber(query: string): Promise<GuardCheckResult> {
    const response = await apiClient.post<GuardCheckResult>('/guard/check', { query })
    return response.data
}

export async function initiateMomoPayment(
    plateNumber: string,
    phoneNumber: string,
    amount: number
): Promise<InitiatePaymentResult> {
    const response = await apiClient.post<InitiatePaymentResult>('/guard/momo/initiate', {
        plateNumber,
        phoneNumber,
        amount,
    })
    return response.data
}

export async function confirmMomoPayment(transactionId: string): Promise<ConfirmPaymentResult> {
    const response = await apiClient.post<ConfirmPaymentResult>('/guard/momo/confirm', {
        transactionId,
    })
    return response.data
}
