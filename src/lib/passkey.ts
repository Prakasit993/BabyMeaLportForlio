import {
    startRegistration,
    browserSupportsWebAuthn,
} from '@simplewebauthn/browser'
import {
    deletePasskeyAction,
    getPasskeysAction,
    savePasskeyAction,
    type PasskeyRow,
} from '@/lib/admin-actions'

const RP_NAME = 'Portfolio Admin'

function getRpId(): string {
    return typeof window !== 'undefined' ? window.location.hostname : 'localhost'
}

function toBase64Url(input: string): string {
    return btoa(input).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function isWebAuthnSupported(): boolean {
    return browserSupportsWebAuthn()
}

export async function registerPasskey(deviceName: string, userEmail: string) {
    if (!userEmail) throw new Error('Not authenticated')

    const challengeBytes = crypto.getRandomValues(new Uint8Array(32))
    const challengeBase64Url = btoa(String.fromCharCode(...challengeBytes))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '')

    const registrationOptions = {
        challenge: challengeBase64Url,
        rp: {
            name: RP_NAME,
            id: getRpId(),
        },
        user: {
            id: toBase64Url(userEmail),
            name: userEmail,
            displayName: userEmail,
        },
        pubKeyCredParams: [
            { alg: -7, type: 'public-key' as const },
            { alg: -257, type: 'public-key' as const },
        ],
        timeout: 60000,
        attestation: 'none' as const,
        authenticatorSelection: {
            authenticatorAttachment: 'platform' as const,
            userVerification: 'required' as const,
            residentKey: 'preferred' as const,
        },
    }

    const credential = await startRegistration({ optionsJSON: registrationOptions })

    const result = await savePasskeyAction({
        credentialId: credential.id,
        publicKey: JSON.stringify(credential.response),
        deviceName: deviceName || 'Unknown Device',
    })

    if (!result.ok) {
        throw new Error(result.error || 'Failed to save passkey')
    }

    return { success: true, credentialId: credential.id }
}

export async function getRegisteredPasskeys(): Promise<PasskeyRow[]> {
    const result = await getPasskeysAction()
    if (!result.ok) return []
    return result.data || []
}

export async function deletePasskey(id: string) {
    const result = await deletePasskeyAction(id)
    if (!result.ok) {
        throw new Error(result.error || 'Failed to delete passkey')
    }
    return { success: true }
}
