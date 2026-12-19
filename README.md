# EU VAT ID Validator
Library for EU VAT number validation. A wrapper for the [REST service provided by the EU](https://ec.europa.eu/taxation_customs/vies/#/technical-information).  

Zero-dependency library that relies only on Node's built-in `fetch`.

## Use-cases
VIES (VAT Information Exchange System) is a free tool provided by the European Commission.
It naturally serves the needs of business sales and paperwork inside the EU, for example:
* Reverse charge: charging 0% VAT for intra-EU sales
* Tax audits and proof: if called with your own VAT ID as the requester, the response contains a `requestIdentifier` that can be stored and audited
* Checking your own status, to make sure other companies can validate your number
* Invoicing automation, ERP integrations and similar systems: double-check numbers on the fly

## Why this library, not just call VIES itself?
VIES is a cross-government system, which means it's not exactly well documented. The library encapsulates that, along with a built-in retry strategy for cases when the service is down at the moment of the request.

Since it's a cross-state tool, the national database of a member state can be down, which could be mistaken for a false-negative check. Instead of returning "not valid", the library retries and, if the member state is still unavailable, throws a `VatValidationError`. You can also check availability up front with `checkViesServiceAvailable`.

## Other libraries and paid solutions
There are plenty of libraries published in the past that use the SOAP version of the service, introducing dependencies. Since the REST version was released, there is no need for dependencies anymore.

Paid solutions, on the other hand, all seem to be just wrappers around VIES, as it's the only authoritative way to obtain such information. Some of them might provide caching for outages, which can be done more cheaply with this library and your own lightweight database.

## Getting Started
Install dependency
```bash
npm install eu-vat-id-validator
```
Import what you need (named imports only)
```typescript
import { validateVatNumber, checkViesServiceAvailable, VatValidationError } from 'eu-vat-id-validator'
```
Check if Member State information is available
```typescript
(async () => {

    const isMemberStateAvailable = await checkViesServiceAvailable('DE')
    console.log(isMemberStateAvailable)

})()
```
Check if a VAT number is valid
```typescript
(async () => {

    const result = await validateVatNumber('DE', '123456789')
    console.log(result.valid)

})()
```
## Options
Return only a boolean indicating whether the VAT number is valid, without additional information
```typescript
(async () => {

    const isVatNumberValid = await validateVatNumber('DE', '123456789', { fullResponse: false })
    console.log(isVatNumberValid)

})()
```
Send your own VAT number as the requester to get a consultation number (`requestIdentifier`) from VIES. Store it with the invoice as proof that the number was checked on `requestDate`.
```typescript
(async () => {

    const result = await validateVatNumber('DE', '123456789', {
        requester: { countryCode: 'IT', vatNumber: '12345678901' }
    })
    console.log(result.valid, result.requestDate, result.requestIdentifier)

})()
```
`requestIdentifier` is only returned with the full response (not with `fullResponse: false`).

## Retry Strategy
The REST service provided by the EU sometimes fails to validate due to various circumstances.  

There is also logic inside the service that can return a successful status code without providing an actual result: the request is technically processed correctly, but it returns an error.  

The library handles this case with a configurable retry. It defaults to 2 seconds of total retry time with a 100-millisecond polling interval.
```typescript
(async () => {

    const isVatNumberValid = await validateVatNumber('DE', '123456789', {
        fullResponse: false,
        retryDelay: 500,
        timeout: 10000
    })
    console.log(isVatNumberValid)

})()
```
## Error Handling
If the library still has no result after all retries, it throws a `VatValidationError` with all available information about the cause.  

Handling is based on the [provided documentation](https://taxation-customs.ec.europa.eu/document/13d951e7-822a-40b4-a0df-ea6dc94b7fbb_en).

If VIES provided details, they are accessible in `error.errorDetails`
```typescript
(async () => {
    try {
        await validateVatNumber('PD', '123456789', { fullResponse: false });
    } catch (error) {
        if (error instanceof VatValidationError) {
            console.warn(`VatValidationError: ${error.message}\n`);
            console.warn(error.errorDetails)
        } else {
            console.warn(`Unexpected error: ${error}\n`);
        }
    }
})()
```

## Issues
If you have a more specific use case or discover an issue, feel free to [report an issue](https://github.com/beyond-danube/eu-vat-id-validator/issues)
