import { apiClient } from '../api/axiosConfig'

export type SubscriberStatus = {
    status: 'ACTIVE' | 'EXPIRED'
    remainingDays: number
    totalPaid: number
    subscriptionStart: string
    subscriptionEnd: string
    plateNumber: string
}

export async function getSubscriptionStatus(userId: string): Promise<SubscriberStatus> {
    // userId is unused in API call (derived from JWT), but kept in signature for now.
    void userId

    const response = await apiClient.get<SubscriberStatus>('/subscriber/status')
    return response.data
}

export async function renewSubscription(userId: string): Promise<{ newEnd: string }> {
    void userId

    const response = await apiClient.post<{ subscriptionEnd: string }>('/subscriber/renew', { months: 1 })

    // backend returns the updated SubscriberProfile; normalize for caller
    return { newEnd: response.data.subscriptionEnd }
}
