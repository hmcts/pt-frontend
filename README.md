## DO NOT MERGE

# pt-frontend

## Getting Started

### Prerequisites

Running the application requires the following tools to be installed in your environment:

- [Node.js](https://nodejs.org/) v24.22.0 or later
- [yarn](https://yarnpkg.com/)
- [Docker](https://www.docker.com)

#### NVM

A better alternative to installing nodejs directly is to use a version manager like [nvm](https://github.com/nvm-sh/nvm)
then running the command:

```
nvm use
```

will ensure you are running the same version of node as determined in the CICD pipelines (it autodetects the .nvmrc file within this repository).

You can take this a step further and integrate auto-detection directly into your [shell](https://github.com/nvm-sh/nvm?tab=readme-ov-file#calling-nvm-use-automatically-in-a-directory-with-a-nvmrc-file)

### Running the application

1. Select the correct Node.js version:

```bash
nvm use
```

2. Install dependencies:

```bash
yarn install
```

3. Start Redis (required for session management on port `6379`):

```bash
docker run -d --name pt-redis -p 6379:6379 redis
```

4. Copy `.env.example` to `.env` and set your secrets there.
   Speak to a team member for the required secrets.

5. Bundle the application:

```bash
yarn build
```

6. Start the application:

```bash
yarn start:dev
```

The applications's home page will be available at http://localhost:4000

You will need to be running the VPN in order to access the pages as well.

### Running with Docker (not implemented yet)

Create docker image:

```bash
docker-compose build
```

Run the application by executing the following command:

```bash
docker-compose up
```

This will start the frontend container exposing the application's port
(set to `4000` in this template app).

In order to test if the application is up, you can visit https://localhost:4000 in your browser.
You should get a very basic home page (no styles, etc.).

## Developing

### Code style

We use [ESLint](https://github.com/typescript-eslint/typescript-eslint)
alongside [Stylelint](https://stylelint.io/) and [Prettier](https://prettier.io/)

Running the linting with auto fix:

```bash
yarn lint:fix
```

### Running the tests

This app uses [Jest](https://jestjs.io//) as the test engine.

Unit tests:

```bash
yarn test:unit
```

Route tests:

```bash
yarn test:routes
```

Smoke tests:

```bash
yarn test:smoke
```

Functional tests:

```bash
yarn test:functional
```

Contract (Pact) tests:

```bash
yarn test:pact
```

Coverage

```bash
yarn test:coverage
```

Accessibility tests (not implemented yet):

```bash
yarn test:a11y
```

### Document uploads

For adding a new document upload step, see [file-upload.md](file-upload.md)

### Security

#### CSRF prevention

[Cross-Site Request Forgery](https://github.com/pillarjs/understanding-csrf) prevention has already been
set up in this template, at the application level. However, you need to make sure that CSRF token
is present in every HTML form that requires it. For that purpose you can use the `csrfProtection` macro,
included in this template app. Your njk file would look like this:

```
{% from "macros/csrf.njk" import csrfProtection %}
...
<form ...>
  ...
    {{ csrfProtection(csrfToken) }}
  ...
</form>
...
```

#### Helmet

This application uses [Helmet](https://helmetjs.github.io/), which adds various security-related HTTP headers
to the responses. Apart from default Helmet functions, following headers are set:

- [Referrer-Policy](https://helmetjs.github.io/docs/referrer-policy/)
- [Content-Security-Policy](https://helmetjs.github.io/docs/csp/)

There is a configuration section related with those headers, where you can specify:

- `referrerPolicy` - value of the `Referrer-Policy` header

Here's an example setup:

```json
    "security": {
      "referrerPolicy": "origin",
    }
```

Make sure you have those values set correctly for your application.

### Healthcheck

The application exposes a health endpoint (https://localhost:4000/health), created with the use of
[Nodejs Healthcheck](https://github.com/hmcts/nodejs-healthcheck) library. This endpoint is defined
in [health.ts](src/main/routes/health.ts) file.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details
