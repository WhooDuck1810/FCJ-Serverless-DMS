// Limits of one upload, shown on the home page and checked on the upload page
export const MAX_FILES = 80;
export const MAX_FILE_SIZE = 5 * 1024 * 1024;

// Same rules as the default password policy of Amplify Auth
export const checkValidPwd = (pwd) => {
    let warningCheck = "";
    const uppercaseRegExp = /(?=.*?[A-Z])/;
    const lowercaseRegExp = /(?=.*?[a-z])/;
    const digitsRegExp = /(?=.*?[0-9])/;
    const symbolRegExp = /[\^$*.[\]{}()?"!@#%&/\\,><':;|_~`=+-]/;
    const minLengthRegExp = /.{8,}/;
    const uppercasePassword = uppercaseRegExp.test(pwd);
    const lowercasePassword = lowercaseRegExp.test(pwd);
    const digitsPassword = digitsRegExp.test(pwd);
    const symbolPassword = symbolRegExp.test(pwd);
    const minLengthPassword = minLengthRegExp.test(pwd);

    if (!uppercasePassword) {
      warningCheck = "At least one Uppercase";
    } else if (!lowercasePassword) {
      warningCheck = "At least one Lowercase";
    } else if (!digitsPassword) {
      warningCheck = "At least one digit";
    } else if (!symbolPassword) {
      warningCheck = "At least one symbol";
    } else if (!minLengthPassword) {
      warningCheck = "At least minumum 8 characters";
    }

    return warningCheck;
}
