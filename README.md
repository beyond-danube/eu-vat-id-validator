# EU VAT ID Validator
Lbrary for EU VAT number validation. Wrapper for [REST service provided by EU](https://ec.europa.eu/taxation_customs/vies/#/technical-information).  

Zero dependency library, relies only on node fetch.

## Use-cases
VIES (VAT Information Exchange System) is a free tool, provided by European Commission.
It natuarally serves needs of business sales and paperwork inside EU, for example:
* Reverse charge, charge 0% VAT for intra-EU sale
* Tax audits and proofs, if called with requester own Tax ID, response contains `requestIdentifier` which can be stored and audited
* Chekin own status, to be sure other companies can validate number
* Invoicing automation, ERP integrations and similar systems, allow to double-check it on flight

## Why this library, not just call VIES itself?
VIES is a cross-government system, which means it's not exacly well documented. Library encapsulates that, along with built-in retry strategy, for a case when service is down just at the moment of request.

Since it's cross-state tool, national database for a member state can be down, resulting false-negative check, library has implicit check for that.

## Other libraries and paid solutions
There are plenty of libraries published in the past, that do utilize SOAP version of service, intoducing dependency. Since REST version was released there is no need in dependecies anymore.

Paid solutions on the other hand all seem to be just a wrapper around VIES, as it's only authoritive way to obtain such information. Some of them might provide caching for cases of outage, which can be done cheaper with this librarty and your own light-weight database.

## Getting Started
Install dependency
```bash
npm install eu-vat-id-validator
```
Check if Member State information is available
```typescript
(async () => {

    const isMemberStateAvailable = await checkViesServiceAvailable('DE')
    console.log(isMemberStateAvailable)

})()
```
Check VAT number is valid
```typescript
(async () => {

    const isVatNumberValid = await validateVatNumber('DE', '123456789')
    console.log(isVatNumberValid)

})()
```
## Options
Return only boolean if VAT number is valid or not, without additional information
```typescript
(async () => {

    const isVatNumberValid = await validateVatNumber('DE', '123456789', { fullResponse: false })
    console.log(isVatNumberValid)

})()
```
## Retry Strategy
REST service provided by EU sometimes fails to validates due to different circumstances.  

There is also logic inside the service, that can return succsesfull status code, while not providing actual result, case is that request is technically processed correctly, while but returns error.  

Library handles this case with configurable retry. Defaults to 2 secondns of total retry with 100 milliseconds polling interval.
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
In case after all retries library will not return results, it will throw `VatValidationError` providing all additional information about a cause.  

Handling is based on [documentation provided](https://taxation-customs.ec.europa.eu/document/13d951e7-822a-40b4-a0df-ea6dc94b7fbb_en).

In case VIES provided details, they will be accecible in `error.errorDetails`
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
In case of more exact use-cases or issue discovered, feel free to [report an issue](https://github.com/beyond-danube/eu-vat-id-validator/issues)
