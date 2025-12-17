import CryptoJS from "crypto-js";
export default class CommonUtility {
    salt = "WhsyhWoVw3nVNx3G";

    // AES encrypt
    aesEcncrypt(data: string) {
        const base64Key = btoa(this.salt);
        const key = CryptoJS.enc.Base64.parse(base64Key);
        const encryptedData = CryptoJS.AES.encrypt(data, key, {
            mode: CryptoJS.mode.ECB,
            padding: CryptoJS.pad.Pkcs7
        });
        return encryptedData.toString();
    }

    // AES decrypt
    aesDecrypt(encryptedData: string) {
        const base64Key = btoa(this.salt);
        const key = CryptoJS.enc.Base64.parse(base64Key);
        const decryptedData = CryptoJS.AES.decrypt(encryptedData, key, {
            mode: CryptoJS.mode.ECB,
            padding: CryptoJS.pad.Pkcs7,
        })
        const decryptedText = decryptedData.toString(CryptoJS.enc.Utf8);
        return decryptedText;
    }

    // convert date to string MM/DD/YYYY
    ConvertDateToMMDDYYYY = (dateVal: any) => {
        const dateValue: any = new Date(dateVal);
        if (dateValue !== null && dateValue !== "" && dateValue !== undefined) {
            let dd = dateValue.getDate();
            let mm = dateValue.getMonth() + 1; //January is 0!
            const yyyy = dateValue.getFullYear();

            if (dd < 10) {
                dd = '0' + dd;
            }
            if (mm < 10) {
                mm = '0' + mm;
            }
            return mm + '/' + dd + '/' + yyyy;
        }
        else {
            return "";
        }
    }

    // check if dateformat is valid
    CheckIfDateFormatIsMMDDYYYY = (dateVal: any) => {
        const dateValue: any = new Date(dateVal);
        let isDateValid = true;
        if (dateValue !== null && dateValue !== "" && dateValue !== undefined) {
            const dd = dateValue.getDate();
            const mm = dateValue.getMonth() + 1; //January is 0!
            const yyyy = dateValue.getFullYear();

            if (dateValue.toDateString() === "Invalid Date") {
                isDateValid = false;
            }
            if (dd > 31 || dd.toString().length > 2) {
                isDateValid = false;
            }
            if (mm > 12 || mm.toString().length > 2) {
                isDateValid = false;
            }
            if (yyyy.toString().length < 4) {
                isDateValid = false;
            }
        }
        return isDateValid;
    }

    checkIfLeftDateGreaterThanRightDate = (leftDate: string, rightDate: string) => {
        let result = false;
        if (leftDate !== "" && rightDate !== "") {
            const [lMonth, lDay, lYear] = leftDate.split("/");
            const [rMonth, rDay, rYear] = rightDate.split("/");

            if (rYear === "1970") {
                return result;
            }
            if (+lYear > +rYear) {
                result = true;
            }
            else if (+lYear === +rYear) {
                if (+lMonth > +rMonth) {
                    result = true;
                }
                else if (+lMonth === +rMonth) {
                    if (+lDay > +rDay) {
                        result = true;
                    }
                }
            }
        }
        return result;
    }

    // convert time to string HH:MM format
    ConvertTimeStringToHHMM = (value: any) => {
        if (value !== null && value !== "" && value !== undefined) {
            const timeStringObj = new Date(value);
            const hour: number = timeStringObj.getHours();
            const minutes: number = timeStringObj.getMinutes();
            const hourString: string = hour < 10 ? ("0" + hour) : ("" + hour);
            const minutesString: string = minutes < 10 ? ("0" + minutes) : ("" + minutes);
            return hourString + ':' + minutesString;
        } else {
            return "";
        }
    }

    // converting date string to date object
    ConvertStringToDateObject = (date = "") => {
        if (date !== null && date !== "") {
            const [month, day, year] = date.split("/"); // format = 12/25/2000
            const dateObj = new Date(+year, +month - 1, +day);
            return dateObj;
        } else {
            return null;
        }
    }

    // converting time string to time object
    ConvertTimeStringToTimeObject = (date = "", time = "") => {
        if (date !== null && date !== "" && time !== null && time !== "") {
            const [month, day, year] = date.split("/"); // format = 12/25/2000
            const [hour, minute, second] = time.split(":"); // format = 16:12:00
            const timeObj = new Date(+year, +month - 1, +day, +hour, +minute, +second);
            return timeObj;
        } else {
            return null;
        }
    }

    Convert12HourTimeStringTo24HourFormatTimeObj = (time = "") => {
        if (time !== null && time !== "" && time !== undefined) {
            const [HHMM, AMPM] = time.split(" "); // format = 09:12 AM or 09:12 PM
            const [hour, minute, second = 0] = HHMM.split(":"); // format = 09:12
            const [month, day, year] = [12, 12, 2023]; // hardcoded
            let hourNumber: number = +hour;

            if (AMPM === "PM") {
                hourNumber = hourNumber + 12;
            }

            const timeObj = new Date(+year, +month - 1, +day, hourNumber, +minute, +second);
            return timeObj;
        } else {
            return null;
        }
    }

    getMax = (arr: any, prop: any) => {
        let max: any;
        for (let i = 0; i < arr.length; i++) { //NOSONAR intentionally hiding method
            if (max == null || parseInt(arr[i][prop]) > parseInt(max[prop])) //NOSONAR intentionally hiding method
                max = arr[i]; //NOSONAR intentionally hiding method
        } //NOSONAR intentionally hiding method
        return max;
    }
}