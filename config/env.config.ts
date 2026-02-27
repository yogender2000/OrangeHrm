
type variables = {
    URL: string;
    VALID_USERNAME: string;
    VALID_PASSWORD: string;
};

function getEnvVariables(name: string) {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Environment variable ${name} is not defined`);
    }
    return value;
}

function loadEnvironmentSpecificeVariables():variables {
    const env = process.env.ENV?.trim().toLowerCase() || "qa"

    console.log(`Loading environment specific variables for ${env}`);
    if (!env) {
        throw new Error('ENV variable is not defined');
    }
    console.log("Url is "+getEnvVariables("QA_URL"))
    console.log(getEnvVariables("QA_VALID_USERNAME"));
    
    switch (env.toLowerCase()) {

        case "qa":
            return {
                
                URL: getEnvVariables("QA_URL"),
                VALID_USERNAME: getEnvVariables("QA_VALID_USERNAME"),
                VALID_PASSWORD: getEnvVariables("QA_VALID_PASSWORD"),

            };
        case "dev":
            return {
                URL: getEnvVariables("DEV_URL"),
                VALID_USERNAME: getEnvVariables("DEV_VALID_USERNAME"),
                VALID_PASSWORD: getEnvVariables("DEV_VALID_PASSWORD"),
            };
        default:
            throw new Error(`Unsupported ENV value: ${env}`);

    }

}
export const secrets: variables = loadEnvironmentSpecificeVariables();