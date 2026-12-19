import { ERRORS_MAP } from "./data/errors-map"

export const EU_COUNTRIES = [
    'AT', 'BE', 'BG', 'CY', 'CZ', 'DE', 'DK', 'EE', 'EL', 'ES', 'FI', 'FR', 'HR', 'HU', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PL', 'PT', 'RO', 'SE', 'SI', 'SK', 'XI'

]

export interface VatValidationResponse {
    countryCode: string
    vatNumber: string
    requestDate: string
    valid: boolean
    name?: string
    address?: string
    /**
     * Consultation number issued by VIES. Only present when a `requester` was sent.
     * Keep it with the invoice as proof the VAT number was checked on `requestDate`.
     */
    requestIdentifier?: string
}

/**
 * Your own VAT number, sent to VIES as the requester
 */
export interface Requester {
    /** Two-letter country code of your VAT number, e.g. 'DE' */
    countryCode: string
    /** Your VAT number without the country prefix */
    vatNumber: string
}

/**
 * Configuration options for VAT validation
 */
export interface ValidationOptions {
    /** 
     * Request timeout in milliseconds 
     * @default 2000 
     */
    timeout?: number
    
    /** 
     * Delay between retry attempts in milliseconds 
     * @default 100 
     */
    retryDelay?: number
    
    /** 
     * Whether to return the full validation response object or just a boolean
     * - `true`: Returns VatValidationResponse object with all details
     * - `false`: Returns boolean indicating validity
     * @default true 
     */
    fullResponse?: boolean

    /**
     * Your own VAT number. When set, VIES returns a consultation number
     * in `requestIdentifier` (only with full response)
     */
    requester?: Requester
}

export interface ViesError {
    actionSucceed: boolean
    errorWrappers: {
        error: string
        message?: string
    }[]
}

export interface StatusCheckResponse {
    vow: {
        available: boolean
    },
    countries: {
        countryCode: string
        availability: 'Unavailable' | 'Available'
    }[]
}

export class VatValidationError extends Error {

    errorDetails?: ViesError

    constructor(message: string, errorDetails?: ViesError) {
        super(message)
        this.name = 'VatValidationError'
        this.errorDetails = errorDetails

        if(this.errorDetails?.errorWrappers) {
            for (const errorWrapper of this.errorDetails.errorWrappers) {
                if(!errorWrapper.message) {
                    errorWrapper.message = ERRORS_MAP[errorWrapper.error as keyof typeof ERRORS_MAP] ?? 'n/a'
                }
            }
        }

        Object.setPrototypeOf(this, VatValidationError.prototype);
    }
}