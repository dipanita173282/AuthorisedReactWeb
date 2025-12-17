import CancelIcon from '@mui/icons-material/Cancel';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import { Autocomplete, Box, Button, Grid, IconButton, Paper, TextField, Typography, Zoom, styled } from "@mui/material";
import Tooltip, { TooltipProps, tooltipClasses } from '@mui/material/Tooltip';
import { DataGridPro, GridColDef } from "@mui/x-data-grid-pro";
import { DesktopDatePicker, DesktopTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { isValid } from 'date-fns';
import Parser from 'html-react-parser';
import React from "react";
import { ConnectedProps, connect } from "react-redux";
import { setStateVariable, updateStateVariables } from "../../AppAction";
import { APP_SETSTATE } from "../../AppActionType";
import CommonUtility from '../../Utility/CommonUtility';
import ConfirmationPopup from '../CommonPopup/ConfirmationPopup';
import ErrorPopup from "../CommonPopup/ErrorPopup";
import InfoPopup from '../CommonPopup/InfoPopup';
import SuccessPopup from '../CommonPopup/SuccessPopup';
import WarningPopup from "../CommonPopup/WarningPopup";
import './OTPreAuthorization.css';
import { GetOTPreAuthPrintContent, GetOTPreAuthorizationData, GetScreenTextValues, UpdateOTPreAuthorizationData } from "./OTPreAuthorizationAction";
import { OTPREAUTH_BTN_NEXTEMPLOYEE, OTPREAUTH_GRID_RECORD_DELETE_RESET, OTPREAUTH_GRID_RECORD_EDIT, OTPREAUTH_GRID_RECORD_EDIT_RESET, OTPREAUTH_OT_AUTH_FIELD_RESET, OTPREAUTH_PAGERESET_UNMOUNT, OTPREAUTH_SETSTATE } from './OTPreAuthorizationActionType';

const windowObj = window as any;

const GridEditTooltip = styled(({ className, ...props }: TooltipProps) => (
    <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
    [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: '#82b6e5',
        color: 'rgba(0, 0, 0, 0.87)',
        boxShadow: theme.shadows[2],
        fontSize: 11,
    },
}));

const GetEmpDetails = () => {
    const storageData = sessionStorage.getItem("EmpDetails") ? sessionStorage.getItem("EmpDetails") : "";
    const userData = storageData ? JSON.parse(storageData) : null;
    return userData;
}

class OTPreAuthorizationPage extends React.Component<Props> {

    async componentDidMount() {
        const { history, setStateVariable } = this.props;
        if (!GetEmpDetails()) {
            history.push("/login");
            return;
        }
        setStateVariable(APP_SETSTATE, "isShowBackdrop", true);
        await this.GetScreenTextValues().then(async () => {
            await this.GetOTPreAuthorizationDataOnPageLoad().then(() => {
                const { setStateVariable } = this.props;
                let submittedBy = "";
                const loggedInData = GetEmpDetails();
                if (loggedInData) {
                    submittedBy = `${loggedInData.userName} (${loggedInData.employeeID})`;
                }
                setStateVariable(OTPREAUTH_SETSTATE, "submittedBy", submittedBy);
                setStateVariable(APP_SETSTATE, "isShowBackdrop", false);
            });
        });
    }

    shouldComponentUpdate() {
        return true;
    }

    componentWillUnmount() {
        const { updateStateVariables } = this.props;
        updateStateVariables(OTPREAUTH_PAGERESET_UNMOUNT);
    }

    commonUtility = new CommonUtility();
    emailRegexPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    selectedEmployeeRef: any = React.createRef();

    GetEncryptedLoggedInEmpID = () => {
        let loggedInEmpID = "";
        const loggedInData = GetEmpDetails();
        if (loggedInData && loggedInData.employeeID) {
            loggedInEmpID = this.commonUtility.aesEcncrypt(loggedInData.employeeID);
        }
        return loggedInEmpID;
    }

    // page load api
    GetOTPreAuthorizationDataOnPageLoad = async () => {
        try {
            const { GetOTPreAuthorizationData } = this.props;
            const param = {
                "empId": "",
                "isPageLoad": true,
                "getEmplist": false,
                "getLocationlist": true,
                "islookupList": true,
                "locationId": "",
                "status": "",
                "loggedinEmpId": this.GetEncryptedLoggedInEmpID(),
            };
            await GetOTPreAuthorizationData(param);
        } catch (error) {
            console.error("Error in OTPreAuthorizationPage.tsx > GetOTPreAuthorizationDataOnPageLoad: " + error);
        }
    }

    GetOTPreAuthEmpDetails = async (calledFrom: string) => {
        try {
            const { otPreAuth, GetOTPreAuthorizationData } = this.props;
            const param = {
                "empId": otPreAuth.selectedEmployee.trim() ? this.commonUtility.aesEcncrypt(`${otPreAuth.selectedEmployee}`) : "",
                "isPageLoad": false,
                "getEmplist": false,
                "getLocationlist": false,
                "islookupList": false,
                "locationId": "",
                "status": calledFrom === "EMP" ? otPreAuth.deafultStatusAbbr : otPreAuth.selectedStatus?.lookupabbreviation || "",
                "loggedinEmpId": this.GetEncryptedLoggedInEmpID(),
                "calledFrom": "EMP_DETAILS_FETCH",
            };
            await GetOTPreAuthorizationData(param);
        } catch (error) {
            console.error("Error in OTPreAuthorizationPage.tsx > GetOTPreAuthorizationDataOnPageLoad: " + error);
        }
    }

    GetOTPreAuthPrintContent = async () => {
        try {
            const { otPreAuth, GetOTPreAuthPrintContent } = this.props;
            const param = {
                "employeeId": otPreAuth.selectedEmployee.trim() ? this.commonUtility.aesEcncrypt(`${otPreAuth.selectedEmployee}`) : "",
                "fromDate": "",
                "locationId": "",
                "status": otPreAuth.selectedStatus?.lookupabbreviation || "",
                "templateName": otPreAuth.templateName,
                "toDate": "",
                "loggedinEmpId": this.GetEncryptedLoggedInEmpID(),
            };
            await GetOTPreAuthPrintContent(param);
        } catch (error) {
            console.error("Error in OTPreAuthorizationPage.tsx > GetOTPreAuthPrintContent: " + error);
        }
    }

    UpdateOTPreAuthorizationData = async (oTPremultipleApproveList: any[] = []) => {
        try {
            const { UpdateOTPreAuthorizationData } = this.props;
            const param = {
                "oTPremultipleApprove": oTPremultipleApproveList,
            };
            await UpdateOTPreAuthorizationData(param);
        } catch (error) {
            console.error("Error in OTPreAuthorizationPage.tsx > UpdateOTPreAuthorizationData: " + error);
        }
    }

    // screen text api
    GetScreenTextValues = async () => {
        try {
            const { GetScreenTextValues } = this.props;
            const param = {
                "applicationAbbreviation": "PREAUTH",
                "languageId": 1,
                "screenId": 2
            };
            await GetScreenTextValues(param);
        } catch (error) {
            console.error("Error in OTPreAuthorizationPage.tsx > GetScreenTextValues: " + error);
        }
    }

    isAnyRecordChanged = () => {
        const { otPreAuth } = this.props;
        let isChanged = otPreAuth.isAnyFieldValueChanged || otPreAuth.rowDataForEdit;

        if (!otPreAuth.selectedEmployee || !otPreAuth.selectedEmployee.trim()) {
            isChanged = false;
        }

        return isChanged;
    }

    handleOnKeyDownAddEditGrid = (e: any) => {
        const { otPreAuth } = this.props;
        if ([9, 13].includes(e.keyCode)) {
            if (otPreAuth.rowDataForEdit) {
                this.handleEditRowValueChanges();
            }
            else {
                this.handleClickAddIcon();
            }
        }
    }

    handleOnBlurAutoSelect = (name: string, e: any) => {
        const { setStateVariable } = this.props;
        const value = e.target.value;
        if (!value || !value.trim()) {
            setStateVariable(OTPREAUTH_SETSTATE, name, null);
        }
        else {
            setStateVariable(OTPREAUTH_SETSTATE, name + "Err", false);
        }
    }

    handleOnKeyDownEmployee = async (e: any) => {
        const { setStateVariable } = this.props;
        if ([9, 13].includes(e.keyCode)) {
            setStateVariable(APP_SETSTATE, "isShowBackdrop", true);
            if ([13].includes(e.keyCode)) {
                this.selectedEmployeeRef.current.blur();
            }
            await this.GetOTPreAuthEmpDetails("EMP").then(() => {
                const { otPreAuth, setStateVariable } = this.props;
                if (!otPreAuth.responseIsSuccess) {
                    this.handleErrorPopupOpen(otPreAuth.responseMessage);
                }
                setStateVariable(APP_SETSTATE, "isShowBackdrop", false);
            });
        }
    }

    handleOnBlurValidation = (e: any) => {
        const { setStateVariable } = this.props;
        const name = e.target.name;
        const value = e.target.value;

        if (["submissionDate"].includes(name)) {
            if (!value || !isValid(new Date(value)) || !this.commonUtility.CheckIfDateFormatIsMMDDYYYY(new Date(value)) || this.commonUtility.checkIfLeftDateGreaterThanRightDate(this.commonUtility.ConvertDateToMMDDYYYY(new Date(value)), this.commonUtility.ConvertDateToMMDDYYYY(new Date()))) {
                setStateVariable(OTPREAUTH_SETSTATE, name + "Err", true);
            }
            else {
                setStateVariable(OTPREAUTH_SETSTATE, name + "Err", false);
            }
        }
        else if (["employeeEmail"].includes(name)) {
            if (!value || !this.emailRegexPattern.test(value) || (windowObj.emailDomainCheck?.trim() && !value.trim().includes(windowObj.emailDomainCheck?.trim()?.toLowerCase()))) {
                setStateVariable(OTPREAUTH_SETSTATE, name + "Err", true);
            }
            else {
                setStateVariable(OTPREAUTH_SETSTATE, name + "Err", false);
            }
        }
        else if (["selectedEmployee"].includes(name)) {
            if (!value || !value?.trim() || Object.keys(value).length === 0) {
                setStateVariable(OTPREAUTH_SETSTATE, name + "Err", true);
            }
            else {
                setStateVariable(OTPREAUTH_SETSTATE, name + "Err", false);
            }
            e.keyCode = 13;
            this.handleOnKeyDownEmployee(e);
        }
        else {
            if (!value || !value?.trim() || Object.keys(value).length === 0) {
                setStateVariable(OTPREAUTH_SETSTATE, name + "Err", true);
            }
            else {
                setStateVariable(OTPREAUTH_SETSTATE, name + "Err", false);
            }
        }
    }

    handleChangeTextField = (e: any) => {
        const { setStateVariable, otPreAuth } = this.props;
        const currentValue = [""].includes(e.target.name) ? ((!isNaN(e.target.value) && !e.target.value.includes(".")) ? e.target.value.trim() : otPreAuth[e.target.name]) : e.target.value;
        setStateVariable(OTPREAUTH_SETSTATE, e.target.name, currentValue);
    }

    handleAutocompleteDropdownChange = (name: string, newValue: any) => {
        const { otPreAuth, setStateVariable } = this.props;
        if (["selectedStatus"].includes(name)) {
            if (otPreAuth.isAnyRowInEditMode) {
                this.handleErrorPopupOpen(otPreAuth.LBL_ROWEDITMODE_VALIDATION);
                return;
            }
            else if (otPreAuth.isAnyFieldValueChanged) {
                setStateVariable(OTPREAUTH_SETSTATE, "fieldNameToSet", name);
                setStateVariable(OTPREAUTH_SETSTATE, "fieldValueToSet", newValue);
                this.handleConfirmPopupOpen(otPreAuth.LBL_UNSAVED_DATA_VALIDATION, "UNSAVED_CONFIRM_DROPDOWN");
                return;
            }
        }
        setStateVariable(OTPREAUTH_SETSTATE, name, newValue).then(async () => {
            if (["selectedStatus"].includes(name)) {
                setStateVariable(APP_SETSTATE, "isShowBackdrop", true);
                await this.GetOTPreAuthEmpDetails("STS").then(() => {
                    const { setStateVariable } = this.props;
                    setStateVariable(APP_SETSTATE, "isShowBackdrop", false);
                });
            }
        });
    }

    handleChangeDateField = (name: string, dateValue: any) => {
        const { setStateVariable } = this.props;
        if (name === "submissionDate" && !dateValue) {
            dateValue = new Date();
        }
        setStateVariable(OTPREAUTH_SETSTATE, name, dateValue);
    }

    handleGridDropdownChange = (name: string, newValue: any) => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_SETSTATE, name, newValue);
    }

    handleChangeGridTextField = (name: string, newValue: any) => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_SETSTATE, name, newValue);
    }

    handleChangeGridDateField = (name: string, dateValue: any) => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_SETSTATE, name, dateValue);
    }

    handleChangeGridNumberTextField = (name: string, newValue: any) => {
        const { setStateVariable, otPreAuth } = this.props;
        const currentValue = (!isNaN(newValue) && !newValue.includes(".")) ? newValue.trim() : otPreAuth[name] || "";
        setStateVariable(OTPREAUTH_SETSTATE, name, currentValue);
    }

    handleSuccessPopupOpen = (msg: string) => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_SETSTATE, "isSuccessPopupOpen", true);
        setStateVariable(OTPREAUTH_SETSTATE, "successPopupMessage", msg);
    }

    handleErrorPopupOpen = (msg: string) => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_SETSTATE, "isErrorPopupOpen", true);
        setStateVariable(OTPREAUTH_SETSTATE, "errorPopupMessage", msg);
    }

    handleInfoPopupOpen = (msg: string) => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_SETSTATE, "isInfoPopupOpen", true);
        setStateVariable(OTPREAUTH_SETSTATE, "infoPopupMessage", msg);
    }

    handleSuccessPopupOkBtn = () => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_SETSTATE, "isSuccessPopupOpen", false);
    };

    handleErrorPopupOkBtn = () => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_SETSTATE, "isErrorPopupOpen", false);
    };

    handleWarningPopupOkBtn = () => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_SETSTATE, "isWarningPopupOpen", false);
    };

    handleInfoPopupOkBtn = () => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_SETSTATE, "isInfoPopupOpen", false);
    };

    handleConfirmPopupOpen = (message: string, openedFrom = "") => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_SETSTATE, "isConfirmationPopupOpen", true);
        setStateVariable(OTPREAUTH_SETSTATE, "confirmationPopupMessage", message);
        setStateVariable(OTPREAUTH_SETSTATE, "confirmationOpenedFrom", openedFrom);
    }

    handleConfirmationPopupYesBtn = async () => {
        const { otPreAuth, setStateVariable, updateStateVariables } = this.props;
        if (otPreAuth.confirmationOpenedFrom === "DELETE_CONFIRM") {
            this.handleConfirmationPopupNoBtn();
            const rowData = { ...otPreAuth.rowDataForDelete };
            const oldOTPreAuthList = [...otPreAuth.otPreAuthList];
            let newOTPreAuthList: any[] = [];
            if (rowData.authorisationID === 0) {
                newOTPreAuthList = oldOTPreAuthList.filter(item => item.id !== rowData.id);
                setStateVariable(OTPREAUTH_SETSTATE, "otPreAuthList", newOTPreAuthList);
                updateStateVariables(OTPREAUTH_GRID_RECORD_DELETE_RESET);
            }
            else {
                rowData.indicator = "D";
                const apiParams: any[] = [];
                const params = {
                    indicator: rowData.indicator,
                    authorisationId: rowData.indicator === "I" ? 0 : rowData.authorisationID,
                    employeeId: otPreAuth.selectedEmployee.trim() ? this.commonUtility.aesEcncrypt(`${otPreAuth.selectedEmployee}`) : "",
                    location: rowData.locationID,
                    workDate: rowData.workDate && isValid(new Date(rowData.workDate)) ? this.commonUtility.ConvertDateToMMDDYYYY(rowData.workDate) : "",
                    time: rowData.time && isValid(new Date(rowData.workDate + " " + rowData.time)) ? this.commonUtility.ConvertTimeStringToHHMM(rowData.workDate + " " + rowData.time) : "",
                    comments: rowData.comments,
                    workOrder: rowData.workOrder,
                    woType: rowData.woType,
                    submittedBy: this.GetEncryptedLoggedInEmpID(),
                    submittedDate: otPreAuth.submissionDate && isValid(new Date(otPreAuth.submissionDate)) ? this.commonUtility.ConvertDateToMMDDYYYY(otPreAuth.submissionDate) : "",
                    email: otPreAuth.employeeEmail,
                }
                apiParams.push(params);
                if (apiParams.length > 0) {
                    await this.handleCommonSubmitMethodFn(apiParams, "ROW_DELETE");
                }
            }
        }
        else if (otPreAuth.confirmationOpenedFrom === "UNSAVED_CONFIRM_DROPDOWN") {
            this.handleConfirmationPopupNoBtn();
            setStateVariable(OTPREAUTH_SETSTATE, "isAnyFieldValueChanged", false);
            setStateVariable(OTPREAUTH_SETSTATE, "isAnyRowInEditMode", false);
            updateStateVariables(OTPREAUTH_GRID_RECORD_EDIT_RESET);
            updateStateVariables(OTPREAUTH_GRID_RECORD_DELETE_RESET).then(() => {
                this.handleAutocompleteDropdownChange(otPreAuth.fieldNameToSet, otPreAuth.fieldValueToSet);
            });
        }
        else if (otPreAuth.confirmationOpenedFrom === "UNSAVED_CONFIRM_NEW_EMPLOYEE") {
            this.handleConfirmationPopupNoBtn();
            updateStateVariables(OTPREAUTH_BTN_NEXTEMPLOYEE);
        }
    }

    handleConfirmationPopupNoBtn = () => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_SETSTATE, "isConfirmationPopupOpen", false);
        setStateVariable(OTPREAUTH_SETSTATE, "confirmationOpenedFrom", "");
    }

    addEditValidationFunction = () => {
        const { otPreAuth, setStateVariable } = this.props;
        let isValidField = true;

        if (!otPreAuth.selectedGridLocation || Object.keys(otPreAuth.selectedGridLocation).length === 0) {
            isValidField = false;
            setStateVariable(OTPREAUTH_SETSTATE, "selectedGridLocationErr", true);
        }
        else {
            setStateVariable(OTPREAUTH_SETSTATE, "selectedGridLocationErr", false);
        }

        if (!otPreAuth.selectedGridWorkDate || !this.commonUtility.CheckIfDateFormatIsMMDDYYYY(otPreAuth.selectedGridWorkDate)) {
            isValidField = false;
            setStateVariable(OTPREAUTH_SETSTATE, "selectedGridWorkDateErr", true);
        }
        else {
            setStateVariable(OTPREAUTH_SETSTATE, "selectedGridWorkDateErr", false);
        }

        if (otPreAuth.selectedGridTime && !isValid(new Date(otPreAuth.selectedGridTime))) {
            isValidField = false;
            setStateVariable(OTPREAUTH_SETSTATE, "selectedGridTimeErr", true);
        }
        else {
            setStateVariable(OTPREAUTH_SETSTATE, "selectedGridTimeErr", false);
        }

        if (!otPreAuth.selectedGridWorkOrder || !otPreAuth.selectedGridWorkOrder.trim()) {
            isValidField = false;
            setStateVariable(OTPREAUTH_SETSTATE, "selectedGridWorkOrderErr", true);
        }
        else {
            setStateVariable(OTPREAUTH_SETSTATE, "selectedGridWorkOrderErr", false);
        }

        if (!otPreAuth.selectedGridWOType || Object.keys(otPreAuth.selectedGridWOType).length === 0) {
            isValidField = false;
            setStateVariable(OTPREAUTH_SETSTATE, "selectedGridWOTypeErr", true);
        }
        else {
            setStateVariable(OTPREAUTH_SETSTATE, "selectedGridWOTypeErr", false);
        }

        if (isValidField) {
            if (!otPreAuth.isCorrectEmployee) {
                isValidField = false;
                this.handleErrorPopupOpen(otPreAuth.LBL_INCORRECT_EMPID);
            }
        }

        const validData = {
            isValid: isValidField,
        }
        return validData;
    }

    submitValidationFunction = (calledFrom: string) => {
        const { otPreAuth, setStateVariable } = this.props;
        let isValidField = true;
        const otPreAuthList = [...otPreAuth.otPreAuthList].filter(x => x.indicator);

        if (!otPreAuth.selectedEmployee || !otPreAuth.selectedEmployee.trim()) {
            isValidField = false;
            setStateVariable(OTPREAUTH_SETSTATE, "selectedEmployeeErr", true);
        }
        else {
            setStateVariable(OTPREAUTH_SETSTATE, "selectedEmployeeErr", false);
        }

        if (!otPreAuth.submittedBy || !otPreAuth.submittedBy.trim()) {
            isValidField = false;
        }

        if (!isValid(new Date(otPreAuth.submissionDate)) || !this.commonUtility.CheckIfDateFormatIsMMDDYYYY(otPreAuth.submissionDate) || this.commonUtility.checkIfLeftDateGreaterThanRightDate(this.commonUtility.ConvertDateToMMDDYYYY(new Date(otPreAuth.submissionDate)), this.commonUtility.ConvertDateToMMDDYYYY(new Date()))) {
            isValidField = false;
            setStateVariable(OTPREAUTH_SETSTATE, "submissionDateErr", true);
        }
        else {
            setStateVariable(OTPREAUTH_SETSTATE, "submissionDateErr", false);
        }

        if (calledFrom !== "U" && otPreAuthList.length > 0 && !this.emailRegexPattern.test(otPreAuth.employeeEmail) || (windowObj.emailDomainCheck?.trim() && !otPreAuth.employeeEmail.toLowerCase().includes(windowObj.emailDomainCheck?.trim()?.toLowerCase()))) {
            isValidField = false;
            setStateVariable(OTPREAUTH_SETSTATE, "employeeEmailErr", true);
        }
        else {
            setStateVariable(OTPREAUTH_SETSTATE, "employeeEmailErr", false);
        }

        if (isValidField) {
            if (!otPreAuth.isCorrectEmployee) {
                isValidField = false;
                this.handleErrorPopupOpen(otPreAuth.LBL_INCORRECT_EMPID);
            }
            else if (otPreAuthList.length === 0 && calledFrom === "") {
                isValidField = false;
                this.handleErrorPopupOpen(otPreAuth.LBL_EMPTY_GRID);
            }
        }

        const validData = {
            isValid: isValidField,
        }
        return validData;
    }

    handleClickSubmitBtn = async () => {
        const { otPreAuth } = this.props;
        if (otPreAuth.isAnyRowInEditMode) {
            this.handleErrorPopupOpen(otPreAuth.LBL_ROWEDITMODE_VALIDATION);
            return;
        }
        const submitValidation = this.submitValidationFunction("");
        if (submitValidation.isValid && otPreAuth.otPreAuthList.length > 0) {
            const apiParams: any[] = [];
            const otPreAuthList = [...otPreAuth.otPreAuthList].filter(x => x.indicator);
            otPreAuthList.forEach((item: any) => {
                const params = {
                    indicator: item.indicator,
                    authorisationId: item.indicator === "I" ? 0 : item.authorisationID,
                    employeeId: otPreAuth.selectedEmployee.trim() ? this.commonUtility.aesEcncrypt(`${otPreAuth.selectedEmployee}`) : "",
                    location: item.locationID,
                    workDate: item.workDate && isValid(new Date(item.workDate)) ? this.commonUtility.ConvertDateToMMDDYYYY(item.workDate) : "",
                    time: item.time && isValid(new Date(item.workDate + " " + item.time)) ? this.commonUtility.ConvertTimeStringToHHMM(item.workDate + " " + item.time) : "",
                    comments: item.comments,
                    workOrder: item.workOrder,
                    woType: item.woType,
                    submittedBy: this.GetEncryptedLoggedInEmpID(),
                    submittedDate: otPreAuth.submissionDate && isValid(new Date(otPreAuth.submissionDate)) ? this.commonUtility.ConvertDateToMMDDYYYY(otPreAuth.submissionDate) : "",
                    email: otPreAuth.employeeEmail,
                }
                apiParams.push(params);
            })

            if (apiParams.length > 0) {
                await this.handleCommonSubmitMethodFn(apiParams, "");
            }
        }
    }

    handleCommonSubmitMethodFn = async (apiParams: any[], calledFrom: string) => {
        const { setStateVariable } = this.props;
        setStateVariable(APP_SETSTATE, "isShowBackdrop", true);
        await this.UpdateOTPreAuthorizationData(apiParams).then(async () => {
            const { otPreAuth, setStateVariable, updateStateVariables } = this.props;
            if (otPreAuth.responseIsSuccess) {
                this.handleSuccessPopupOpen(otPreAuth.responseMessage);
                await this.GetOTPreAuthEmpDetails("").then(() => {
                    const { setStateVariable } = this.props;
                    setStateVariable(APP_SETSTATE, "isShowBackdrop", false);
                });
                if (calledFrom === "ROW_UPDATE") {
                    updateStateVariables(OTPREAUTH_GRID_RECORD_EDIT_RESET);
                }
                else if (calledFrom === "ROW_DELETE") {
                    updateStateVariables(OTPREAUTH_GRID_RECORD_DELETE_RESET);
                }
                else {
                    updateStateVariables(OTPREAUTH_OT_AUTH_FIELD_RESET);
                }
            }
            else {
                this.handleErrorPopupOpen(otPreAuth.responseMessage);
                setStateVariable(APP_SETSTATE, "isShowBackdrop", false);
            }
        })
    }

    handleClickPrintBtn = async () => {
        await this.GetOTPreAuthPrintContent().then(() => {
            const { otPreAuth, setStateVariable } = this.props;
            if (otPreAuth.responseIsSuccess) {
                if (otPreAuth.previewContent) {
                    windowObj.print();
                }
            }
            else {
                setStateVariable(OTPREAUTH_SETSTATE, "previewContent", "");
                this.handleInfoPopupOpen(otPreAuth.responseMessage);
            }
        })
    }

    handleClickNextEmployeeBtn = () => {
        const { otPreAuth, updateStateVariables } = this.props;
        if (otPreAuth.isAnyRowInEditMode) {
            this.handleErrorPopupOpen(otPreAuth.LBL_ROWEDITMODE_VALIDATION);
        }
        else if (otPreAuth.isAnyFieldValueChanged) {
            this.handleConfirmPopupOpen(otPreAuth.LBL_UNSAVED_DATA_VALIDATION, "UNSAVED_CONFIRM_NEW_EMPLOYEE");
        }
        else {
            updateStateVariables(OTPREAUTH_BTN_NEXTEMPLOYEE);
        }
    }

    handleClickAddIcon = () => {
        const { otPreAuth, setStateVariable, updateStateVariables } = this.props;
        const validation = this.addEditValidationFunction();
        if (validation.isValid) {
            const oldOTPreAuthList = [...otPreAuth.otPreAuthList];
            const maxId = oldOTPreAuthList.length > 0 ? this.commonUtility.getMax(oldOTPreAuthList, "id").id : 0;
            const rowModel = {
                id: maxId + 1,
                authorisationID: 0,
                location: otPreAuth.selectedGridLocation?.location || "",
                locationID: otPreAuth.selectedGridLocation?.locationId || "",
                workDate: otPreAuth.selectedGridWorkDate && isValid(new Date(otPreAuth.selectedGridWorkDate)) ? this.commonUtility.ConvertDateToMMDDYYYY(otPreAuth.selectedGridWorkDate) : "",
                time: otPreAuth.selectedGridTime && isValid(new Date(otPreAuth.selectedGridTime)) ? this.commonUtility.ConvertTimeStringToHHMM(otPreAuth.selectedGridTime) : "",
                comments: otPreAuth.selectedGridComments,
                workOrder: otPreAuth.selectedGridWorkOrder,
                woType: otPreAuth.selectedGridWOType?.lookupabbreviation || "",
                status: "",
                statusValue: "",
                indicator: "I"
            }
            oldOTPreAuthList.unshift(rowModel);
            setStateVariable(OTPREAUTH_SETSTATE, "otPreAuthList", oldOTPreAuthList);
            setStateVariable(OTPREAUTH_SETSTATE, "isAnyFieldValueChanged", true);
            updateStateVariables(OTPREAUTH_GRID_RECORD_EDIT_RESET);
        }
    }

    handleEditRowValueChanges = async () => {
        const { otPreAuth, setStateVariable, updateStateVariables } = this.props;
        const validation = this.addEditValidationFunction();
        const submitValidation = this.submitValidationFunction("U");
        if (validation.isValid && submitValidation.isValid) {
            const apiParams: any[] = [];
            const otPreAuthList = structuredClone([...otPreAuth.otPreAuthList]);
            const index = otPreAuthList.findIndex((x: any) => x.id === otPreAuth.rowDataForEdit?.id);
            if (index > -1) {
                otPreAuthList[index].location = otPreAuth.selectedGridLocation?.location || "";
                otPreAuthList[index].locationID = otPreAuth.selectedGridLocation?.locationId || "";
                otPreAuthList[index].workDate = otPreAuth.selectedGridWorkDate && isValid(new Date(otPreAuth.selectedGridWorkDate)) ? this.commonUtility.ConvertDateToMMDDYYYY(otPreAuth.selectedGridWorkDate) : "";
                otPreAuthList[index].time = otPreAuth.selectedGridTime && isValid(new Date(otPreAuth.selectedGridTime)) ? this.commonUtility.ConvertTimeStringToHHMM(otPreAuth.selectedGridTime) : "";
                otPreAuthList[index].comments = otPreAuth.selectedGridComments;
                otPreAuthList[index].workOrder = otPreAuth.selectedGridWorkOrder;
                otPreAuthList[index].woType = otPreAuth.selectedGridWOType?.lookupabbreviation || "";
                otPreAuthList[index].indicator = otPreAuthList[index].indicator === "I" ? "I" : "U";

                const updatedRow = structuredClone(otPreAuthList[index]);

                if (updatedRow.authorisationID > 0) {
                    const params = {
                        indicator: updatedRow.indicator,
                        authorisationId: updatedRow.indicator === "I" ? 0 : updatedRow.authorisationID,
                        employeeId: otPreAuth.selectedEmployee.trim() ? this.commonUtility.aesEcncrypt(`${otPreAuth.selectedEmployee}`) : "",
                        location: updatedRow.locationID,
                        workDate: updatedRow.workDate && isValid(new Date(updatedRow.workDate)) ? this.commonUtility.ConvertDateToMMDDYYYY(updatedRow.workDate) : "",
                        time: updatedRow.time && isValid(new Date(updatedRow.workDate + " " + updatedRow.time)) ? this.commonUtility.ConvertTimeStringToHHMM(updatedRow.workDate + " " + updatedRow.time) : "",
                        comments: updatedRow.comments,
                        workOrder: updatedRow.workOrder,
                        woType: updatedRow.woType,
                        submittedBy: this.GetEncryptedLoggedInEmpID(),
                        submittedDate: otPreAuth.submissionDate && isValid(new Date(otPreAuth.submissionDate)) ? this.commonUtility.ConvertDateToMMDDYYYY(otPreAuth.submissionDate) : "",
                        email: otPreAuth.employeeEmail,
                    }
                    apiParams.push(params);
                    if (apiParams.length > 0) {
                        await this.handleCommonSubmitMethodFn(apiParams, "ROW_UPDATE");
                    }
                }
                else {
                    setStateVariable(OTPREAUTH_SETSTATE, "otPreAuthList", otPreAuthList);
                    setStateVariable(OTPREAUTH_SETSTATE, "isAnyFieldValueChanged", true);
                    setStateVariable(OTPREAUTH_SETSTATE, "isAnyRowInEditMode", false);
                    updateStateVariables(OTPREAUTH_GRID_RECORD_EDIT_RESET);
                }
            }
        }
    }

    handleClickEditIcon = (rowData: any) => {
        const { otPreAuth, setStateVariable, updateStateVariables } = this.props;
        const selectedGridLocation = otPreAuth.locationList.find((x: any) => x.locationId === rowData.locationID) || null;
        const selectedGridWorkDate = new Date(rowData.workDate);
        const selectedGridTime = rowData.time ? new Date(rowData.workDate + " " + rowData.time) : null;
        const selectedGridComments = rowData.comments;
        const selectedGridWorkOrder = rowData.workOrder;
        const selectedGridWOType = otPreAuth.woTypeList.find((x: any) => x.lookupabbreviation === rowData.woType) || null;
        const data = {
            rowData: rowData,
            rowDataForEdit: rowData,
            selectedGridLocation: selectedGridLocation,
            selectedGridWorkDate: selectedGridWorkDate,
            selectedGridTime: selectedGridTime,
            selectedGridComments: selectedGridComments,
            selectedGridWorkOrder: selectedGridWorkOrder,
            selectedGridWOType: selectedGridWOType,
        }
        updateStateVariables(OTPREAUTH_GRID_RECORD_EDIT, data);
        setStateVariable(OTPREAUTH_SETSTATE, "isAnyRowInEditMode", true);
    }

    handleClickCancelIcon = () => {
        const { setStateVariable, updateStateVariables } = this.props;
        updateStateVariables(OTPREAUTH_GRID_RECORD_EDIT_RESET);
        setStateVariable(OTPREAUTH_SETSTATE, "isAnyRowInEditMode", false);
    }

    handleClickDeleteIcon = (rowData: any) => {
        const { otPreAuth, setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_SETSTATE, "rowDataForDelete", rowData);
        this.handleConfirmPopupOpen(otPreAuth.LBL_DELETE_CONFIRMATION_MESSAGE, "DELETE_CONFIRM");
    }

    handleClickLogoutIcon = () => {
        const { history } = this.props;
        sessionStorage.clear();
        history.push("/login");
    }

    PreAuthorizationLabelSection = () => {
        const { otPreAuth } = this.props;
        return (
            <Paper elevation={3} sx={{ p: 1 }}>
                <Grid alignItems="center" container>
                    <Grid item xs={12}>
                        <Typography className="headerLblStyle">{otPreAuth.LBL_HEADER}</Typography>
                    </Grid>

                    <Grid item xs>
                        <Typography className="descriptionLblStyle">{otPreAuth.LBL_DESCRIPTION}</Typography>
                    </Grid>

                    <Grid item>
                        <GridEditTooltip TransitionComponent={Zoom} arrow title={otPreAuth.LBL_LOGOUT}>
                            <IconButton
                                className="logoutIcon"
                                onClick={this.handleClickLogoutIcon}
                            >
                                <PowerSettingsNewIcon />
                            </IconButton>
                        </GridEditTooltip>
                    </Grid>
                </Grid>
            </Paper>
        )
    }

    PreAuthorizationSection = () => {
        const { otPreAuth } = this.props;
        const star = "*";
        const gridColumns: GridColDef[] = [
            {
                field: "id",
                headerName: "",
                headerAlign: "center",
                align: "center",
                width: 30,
                minWidth: 30,
                type: "string",
                renderCell: (params) => {
                    return (
                        <Grid>
                            <IconButton>
                                {params.row.status === "APP" ?
                                    <img alt="apprved-tick" height={12} src={process.env.PUBLIC_URL + "/StatusImages/apprved-tick.png"} style={{ paddingBottom: 2 }} width={20} /> :
                                    params.row.status === "PFA" ?
                                        <img alt="submit-tick" height={12} src={process.env.PUBLIC_URL + "/StatusImages/submit-tick.png"} style={{ paddingBottom: 2 }} width={20} /> :
                                        params.row.status === "DN" ?
                                            <CloseIcon className='denyIcon' fontSize='small' /> :
                                            null}
                            </IconButton>
                        </Grid>
                    );
                },
            }, // icons  
            {
                field: "actions",
                headerName: "",
                width: 70,
                renderCell: (params) => {
                    const { otPreAuth } = this.props;
                    const isInEditMode = otPreAuth.rowDataForEdit?.id === params.row.id;
                    const isEditDisable = otPreAuth.rowDataForEdit ? (otPreAuth.rowDataForEdit?.id !== params.row.id) : !otPreAuth.selectedEmployee.trim() ? true : false;
                    const isDeleteDisable = otPreAuth.rowDataForEdit || !otPreAuth.selectedEmployee.trim() ? true : false;
                    return (
                        <Grid>
                            {isInEditMode ? (
                                <GridEditTooltip TransitionComponent={Zoom} arrow title={otPreAuth.LBL_BTN_CANCEL}>
                                    <IconButton
                                        aria-label="cancel"
                                        color="primary"
                                        onClick={this.handleClickCancelIcon}
                                        size="small"
                                        sx={{ p: "0px 2px" }}
                                    >
                                        <CancelIcon />
                                    </IconButton>
                                </GridEditTooltip>
                            ) : (
                                <GridEditTooltip TransitionComponent={Zoom} arrow title={otPreAuth.LBL_BTN_EDIT}>
                                    <IconButton
                                        aria-label="edit"
                                        color="primary"
                                        disabled={["APP"].includes(params.row.status) || isEditDisable}
                                        onClick={() => this.handleClickEditIcon(params.row)}
                                        size="small"
                                        sx={{ p: "0px 2px" }}
                                    >
                                        <EditIcon />
                                    </IconButton>
                                </GridEditTooltip>
                            )}

                            <GridEditTooltip TransitionComponent={Zoom} arrow title={otPreAuth.LBL_BTN_DELETE}>
                                <IconButton
                                    aria-label="delete"
                                    color="error"
                                    disabled={["APP", "DN"].includes(params.row.status) || isDeleteDisable}
                                    onClick={() => this.handleClickDeleteIcon(params.row)}
                                    size="small"
                                    sx={{ p: "0px 2px" }}
                                >
                                    <DeleteIcon />
                                </IconButton>
                            </GridEditTooltip>
                        </Grid>
                    )
                }
            },
            {
                field: "location",
                headerName: otPreAuth.LBL_LOCATION,
                minWidth: 170,
                flex: 1,
                renderCell: (params) => {
                    return (
                        <GridEditTooltip TransitionComponent={Zoom} arrow title={params.row.locationID ? params.row.location + " [" + params.row.locationID + "]" : params.row.location}>
                            <span>{params.row.locationID ? params.row.location + " [" + params.row.locationID + "]" : params.row.location}</span>
                        </GridEditTooltip>
                    )
                }
            }, // location
            {
                field: "workDate",
                headerName: otPreAuth.LBL_DATE,
                width: 110,
                renderCell: (params) => {
                    return (
                        <GridEditTooltip TransitionComponent={Zoom} arrow title={params.row.workDate}>
                            <span>{params.row.workDate}</span>
                        </GridEditTooltip>
                    )
                }
            }, // workDate
            {
                field: "time",
                headerName: otPreAuth.LBL_TIME,
                width: 90,
                renderCell: (params) => {
                    return (
                        <GridEditTooltip TransitionComponent={Zoom} arrow title={params.row.time}>
                            <span>{params.row.time}</span>
                        </GridEditTooltip>
                    )
                }
            }, // time
            {
                field: "comments",
                headerName: otPreAuth.LBL_COMMENTS,
                minWidth: 130,
                flex: 1,
                renderCell: (params) => {
                    return (
                        <GridEditTooltip TransitionComponent={Zoom} arrow title={params.row.comments}>
                            <span>{params.row.comments}</span>
                        </GridEditTooltip>
                    )
                }
            }, // comments
            {
                field: "workOrder",
                headerName: otPreAuth.LBL_WORKORDER,
                width: 110,
                renderCell: (params) => {
                    return (
                        <GridEditTooltip TransitionComponent={Zoom} arrow title={params.row.workOrder}>
                            <span>{params.row.workOrder}</span>
                        </GridEditTooltip>
                    )
                }
            }, // workOrder
            {
                field: "woType",
                headerName: otPreAuth.LBL_WOTYPE,
                width: 100,
                renderCell: (params) => {
                    return (
                        <GridEditTooltip TransitionComponent={Zoom} arrow title={params.row.woType}>
                            <span>{params.row.woType}</span>
                        </GridEditTooltip>
                    )
                }
            }, // woType
            {
                field: "statusValue",
                headerName: otPreAuth.LBL_STATUS,
                width: 100,
                renderCell: (params) => {
                    return (
                        <GridEditTooltip TransitionComponent={Zoom} arrow title={params.row.statusValue}>
                            <span>{params.row.statusValue}</span>
                        </GridEditTooltip>
                    )
                }
            }, // statusValue
        ];

        return (
            <Paper elevation={3} sx={{ p: 1 }}>
                <Grid alignItems="center" container spacing={1}>
                    <Grid item sm={1.5} xs={12}>
                        <Grid container>
                            <Grid item textAlign="left" xs={12}>
                                <Typography className="labelStyle">
                                    {otPreAuth.LBL_EMPLOYEEID}

                                    <span className='redAsterisk'>{star}</span>
                                </Typography>
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    disabled={this.isAnyRecordChanged()}
                                    error={otPreAuth.selectedEmployeeErr}
                                    fullWidth
                                    helperText=" "
                                    inputRef={this.selectedEmployeeRef}
                                    name="selectedEmployee"
                                    onBlur={this.handleOnBlurValidation}
                                    onChange={(e: any) => this.handleChangeGridNumberTextField(e.target.name, e.target.value)}
                                    onKeyDown={this.handleOnKeyDownEmployee}
                                    size="small"
                                    value={otPreAuth.selectedEmployee}
                                />
                            </Grid>
                        </Grid>
                    </Grid>

                    <Grid item sm={2.5} xs={12}>
                        <Grid container>
                            <Grid item textAlign="left" xs={12}>
                                <Typography className="labelStyle">{otPreAuth.LBL_EMP_NAME}</Typography>
                            </Grid>

                            <Grid item xs={12}>
                                <GridEditTooltip TransitionComponent={Zoom} arrow placement="top-end" title={otPreAuth.employeeFirstName}>
                                    <TextField
                                        InputProps={{ readOnly: true }}
                                        fullWidth
                                        helperText={otPreAuth.LBL_FIRST_NAME}
                                        name="employeeFirstName"
                                        size="small"
                                        value={otPreAuth.employeeFirstName}
                                    />
                                </GridEditTooltip>
                            </Grid>
                        </Grid>
                    </Grid>

                    <Grid item sm={2.5} xs={12}>
                        <Grid container>
                            <Grid item sx={{ display: { sm: "block", xs: "none" } }} textAlign="left" xs={12}>
                                <Typography className="labelStyle">&nbsp;</Typography>
                            </Grid>

                            <Grid item xs={12}>
                                <GridEditTooltip TransitionComponent={Zoom} arrow placement="top" title={otPreAuth.employeeLastName}>
                                    <TextField
                                        InputProps={{ readOnly: true }}
                                        fullWidth
                                        helperText={otPreAuth.LBL_LAST_NAME}
                                        name="employeeLastName"
                                        size="small"
                                        value={otPreAuth.employeeLastName}
                                    />
                                </GridEditTooltip>
                            </Grid>
                        </Grid>
                    </Grid>

                    <Grid item sm={5.5} xs={12}>
                        <Grid container>
                            <Grid item textAlign="left" xs={12}>
                                <Typography className="labelStyle">{otPreAuth.LBL_HOMESCHOOL}</Typography>
                            </Grid>

                            <Grid item xs={12}>
                                <GridEditTooltip TransitionComponent={Zoom} arrow placement="top" title={otPreAuth.homeSchool}>
                                    <TextField
                                        InputProps={{ readOnly: true }}
                                        fullWidth
                                        helperText=" "
                                        name="homeSchool"
                                        size="small"
                                        value={otPreAuth.homeSchool}
                                    />
                                </GridEditTooltip>
                            </Grid>
                        </Grid>
                    </Grid>

                    <Grid item xs={12}>
                        <fieldset className='preAuthorizationSearchSectionFieldset'>
                            <Grid alignItems="center" container spacing={1}>
                                <Grid item sm={3.9} xs={12}>
                                    <Grid container>
                                        <Grid item textAlign="left" xs={12}>
                                            <Typography className="labelStyle">
                                                {otPreAuth.LBL_LOCATION}

                                                <span className='redAsterisk'>{star}</span>
                                            </Typography>
                                        </Grid>

                                        <Grid item xs={12}>
                                            <Autocomplete
                                                autoComplete
                                                autoHighlight
                                                autoSelect
                                                fullWidth
                                                getOptionLabel={(option) => option.locationId ? `${option.location} [${option.locationId}]` : option.location}
                                                id="selectedGridLocation"
                                                isOptionEqualToValue={(option: any, value: any) => option.locationId === value.locationId}
                                                onBlur={(e: any) => this.handleOnBlurAutoSelect("selectedGridLocation", e)}
                                                onChange={(event, newValue) => { this.handleGridDropdownChange("selectedGridLocation", newValue) }}
                                                options={otPreAuth.locationList}
                                                renderInput={(inputParams: any) => <TextField {...inputParams} error={otPreAuth.selectedGridLocationErr} onKeyDown={this.handleOnKeyDownAddEditGrid} />}
                                                renderOption={(props: any, option: any) => (
                                                    <li {...props} key={option.locationId}>
                                                        {option.locationId ? `${option.location} [${option.locationId}]` : option.location}
                                                    </li>
                                                )}
                                                size="small"
                                                value={otPreAuth.selectedGridLocation}
                                            />
                                        </Grid>
                                    </Grid>
                                </Grid>

                                <Grid item sm={1.8} xs={12}>
                                    <Grid container>
                                        <Grid item textAlign="left" xs={12}>
                                            <Typography className="labelStyle">
                                                {otPreAuth.LBL_DATE}

                                                <span className='redAsterisk'>{star}</span>
                                            </Typography>
                                        </Grid>

                                        <Grid item xs={12}>
                                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                                                <DesktopDatePicker
                                                    inputFormat="MM/dd/yyyy"
                                                    onChange={(dateValue: any) => this.handleChangeGridDateField("selectedGridWorkDate", dateValue)}
                                                    reduceAnimations
                                                    renderInput={(inputParams: any) => (
                                                        <TextField
                                                            {...inputParams}
                                                            error={otPreAuth.selectedGridWorkDateErr}
                                                            fullWidth
                                                            name='selectedGridWorkDate'
                                                            onKeyDown={this.handleOnKeyDownAddEditGrid}
                                                            size='small'
                                                        />
                                                    )}
                                                    value={otPreAuth.selectedGridWorkDate}
                                                />
                                            </LocalizationProvider>
                                        </Grid>
                                    </Grid>
                                </Grid>

                                <Grid item sm={1.3} xs={12}>
                                    <Grid container>
                                        <Grid item textAlign="left" xs={12}>
                                            <Typography className="labelStyle">{otPreAuth.LBL_TIME}</Typography>
                                        </Grid>

                                        <Grid item xs={12}>
                                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                                                <DesktopTimePicker
                                                    inputFormat="HH:mm"
                                                    onChange={(timeValue: any) => this.handleChangeGridDateField("selectedGridTime", timeValue)}
                                                    renderInput={(inputParams: any) => (
                                                        <TextField
                                                            {...inputParams}
                                                            error={otPreAuth.selectedGridTimeErr}
                                                            fullWidth
                                                            name='selectedGridTime'
                                                            onKeyDown={this.handleOnKeyDownAddEditGrid}
                                                            size='small'
                                                        />
                                                    )}
                                                    value={otPreAuth.selectedGridTime}
                                                />
                                            </LocalizationProvider>
                                        </Grid>
                                    </Grid>
                                </Grid>

                                <Grid item sm={2.4} xs={12}>
                                    <Grid container>
                                        <Grid item textAlign="left" xs={12}>
                                            <Typography className="labelStyle">{otPreAuth.LBL_COMMENTS}</Typography>
                                        </Grid>

                                        <Grid item xs={12}>
                                            <TextField
                                                fullWidth
                                                name="selectedGridComments"
                                                onChange={(e: any) => this.handleChangeGridTextField(e.target.name, e.target.value)}
                                                onKeyDown={this.handleOnKeyDownAddEditGrid}
                                                size="small"
                                                value={otPreAuth.selectedGridComments}
                                            />
                                        </Grid>
                                    </Grid>
                                </Grid>

                                <Grid item sm={1.3} xs={12}>
                                    <Grid container>
                                        <Grid item textAlign="left" xs={12}>
                                            <Typography className="labelStyle">
                                                {otPreAuth.LBL_WORKORDER}

                                                <span className='redAsterisk'>{star}</span>
                                            </Typography>
                                        </Grid>

                                        <Grid item xs={12}>
                                            <TextField
                                                error={otPreAuth.selectedGridWorkOrderErr}
                                                fullWidth
                                                name="selectedGridWorkOrder"
                                                onChange={(e: any) => this.handleChangeGridTextField(e.target.name, e.target.value)}
                                                onKeyDown={this.handleOnKeyDownAddEditGrid}
                                                size="small"
                                                value={otPreAuth.selectedGridWorkOrder}
                                            />
                                        </Grid>
                                    </Grid>
                                </Grid>

                                <Grid item sm={1.3} xs={12}>
                                    <Grid container>
                                        <Grid item textAlign="left" xs={12}>
                                            <Typography className="labelStyle">
                                                {otPreAuth.LBL_WOTYPE}

                                                <span className='redAsterisk'>{star}</span>
                                            </Typography>
                                        </Grid>

                                        <Grid item xs={12}>
                                            <Autocomplete
                                                autoComplete
                                                autoHighlight
                                                autoSelect
                                                fullWidth
                                                getOptionLabel={(option) => option.lookupvalue}
                                                id="selectedGridWOType"
                                                isOptionEqualToValue={(option: any, value: any) => option.lookuptablevalueID === value.lookuptablevalueID}
                                                onBlur={(e: any) => this.handleOnBlurAutoSelect("selectedGridWOType", e)}
                                                onChange={(event, newValue) => { this.handleGridDropdownChange("selectedGridWOType", newValue) }}
                                                options={otPreAuth.woTypeList}
                                                renderInput={(inputParams: any) => <TextField {...inputParams} error={otPreAuth.selectedGridWOTypeErr} onKeyDown={this.handleOnKeyDownAddEditGrid} />}
                                                renderOption={(props: any, option: any) => (
                                                    <li {...props} key={option.lookuptablevalueID}>
                                                        {option.lookupvalue}
                                                    </li>
                                                )}
                                                size="small"
                                                value={otPreAuth.selectedGridWOType}
                                            />
                                        </Grid>
                                    </Grid>
                                </Grid>
                            </Grid>
                        </fieldset>
                    </Grid>

                    <Grid item xs={12}>
                        <Grid alignItems="flex-end" container spacing={1}>
                            <Grid item>
                                <Typography className="gridCaptionStyle" textAlign="left">{otPreAuth.LBL_GRID_CAPTION}</Typography>
                            </Grid>

                            <Grid item xs>
                                <Typography className="gridAddEditMsgStyle" textAlign="center">{otPreAuth.LBL_ADD_EDIT_MSG}</Typography>
                            </Grid>

                            <Grid item ml="auto" sm={2.3} xs={12}>
                                <Grid alignItems="center" container spacing={1}>
                                    <Grid item>
                                        <Typography className="labelStyle">{otPreAuth.LBL_STATUS}</Typography>
                                    </Grid>

                                    <Grid item xs>
                                        <Autocomplete
                                            autoComplete
                                            autoHighlight
                                            autoSelect={false}
                                            fullWidth
                                            getOptionLabel={(option) => option.lookupvalue}
                                            id="selectedStatus"
                                            isOptionEqualToValue={(option: any, value: any) => option.lookuptablevalueID === value.lookuptablevalueID}
                                            onChange={(event, newValue) => { this.handleAutocompleteDropdownChange("selectedStatus", newValue) }}
                                            options={otPreAuth.preAuthStatusList}
                                            renderInput={(inputParams: any) => <TextField {...inputParams} />}
                                            renderOption={(props: any, option: any) => (
                                                <li {...props} key={option.lookuptablevalueID}>
                                                    {option.lookupvalue}
                                                </li>
                                            )}
                                            size="small"
                                            value={otPreAuth.selectedStatus}
                                        />
                                    </Grid>
                                </Grid>
                            </Grid>

                            {/* <Grid item ml="auto">
                                <GridEditTooltip TransitionComponent={Zoom} arrow title={otPreAuth.LBL_BTN_ADD}>
                                    <IconButton
                                        aria-label="add"
                                        className="iconBtnStyle"
                                        color="primary"
                                        onClick={this.handleClickAddIcon}
                                        size="small"
                                    >
                                        <AddBoxIcon />
                                    </IconButton>
                                </GridEditTooltip>
                            </Grid> */}

                            <Grid className="preAuthDataGridBox" item xs={12}>
                                <DataGridPro
                                    columns={gridColumns}
                                    getRowClassName={(params) => {
                                        return (
                                            !(["PFA", "DN", ""].includes(params.row.status)) ? "disableRow" : ""
                                        )
                                    }}
                                    headerHeight={28}
                                    hideFooter
                                    rowHeight={25}
                                    rows={otPreAuth.otPreAuthList.filter((x: any) => x.indicator !== "D")}
                                />
                            </Grid>
                        </Grid>
                    </Grid>

                    <Grid item sm={4} xs={12}>
                        <Grid container>
                            <Grid item textAlign="left" xs={12}>
                                <Typography className="labelStyle">
                                    {otPreAuth.LBL_SUBMITTED_BY}

                                    <span className='redAsterisk'>{star}</span>
                                </Typography>
                            </Grid>

                            <Grid item xs={12}>
                                <GridEditTooltip TransitionComponent={Zoom} arrow placement="top" title={otPreAuth.submittedBy}>
                                    <TextField
                                        InputProps={{ readOnly: true }}
                                        fullWidth
                                        helperText=" "
                                        name="submittedBy"
                                        size="small"
                                        value={otPreAuth.submittedBy}
                                    />
                                </GridEditTooltip>
                            </Grid>
                        </Grid>
                    </Grid>

                    <Grid item sm={2.5} xs={12}>
                        <Grid container>
                            <Grid item textAlign="left" xs={12}>
                                <Typography className="labelStyle">
                                    {otPreAuth.LBL_SUBMISSION_DATE}

                                    <span className='redAsterisk'>{star}</span>
                                </Typography>
                            </Grid>

                            <Grid className="datePickerClass" item xs={12}>
                                <LocalizationProvider dateAdapter={AdapterDateFns}>
                                    <DesktopDatePicker
                                        inputFormat="MM/dd/yyyy"
                                        maxDate={new Date()}
                                        onChange={(dateValue: any) => this.handleChangeDateField("submissionDate", dateValue)}
                                        reduceAnimations
                                        renderInput={(params: any) => (
                                            <TextField
                                                {...params}
                                                error={otPreAuth.submissionDateErr}
                                                fullWidth
                                                helperText={otPreAuth.LBL_SUBMISSION_DATE_HELPERTXT}
                                                name='submissionDate'
                                                onBlur={this.handleOnBlurValidation}
                                                size='small'
                                            />
                                        )}
                                        value={otPreAuth.submissionDate}
                                    />
                                </LocalizationProvider>
                            </Grid>
                        </Grid>
                    </Grid>

                    <Grid item sm={5.5} xs={12}>
                        <Grid container>
                            <Grid item textAlign="left" xs={12}>
                                <Typography className="labelStyle">
                                    {otPreAuth.LBL_EMAIL}

                                    <span className='redAsterisk'>{star}</span>
                                </Typography>
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    error={otPreAuth.employeeEmailErr}
                                    fullWidth
                                    helperText={otPreAuth.LBL_EMAIL_HELPERTXT}
                                    name="employeeEmail"
                                    onBlur={this.handleOnBlurValidation}
                                    onChange={this.handleChangeTextField}
                                    size="small"
                                    value={otPreAuth.employeeEmail}
                                />
                            </Grid>
                        </Grid>
                    </Grid>

                    <Grid item xs={12}>
                        <Grid alignItems="center" container justifyContent="center" spacing={1}>
                            <Grid item xs={2}>
                                <Button className="otSpecialBtn" disableElevation disabled={!otPreAuth.selectedEmployee.trim()} fullWidth onClick={this.handleClickPrintBtn} variant="contained">
                                    <Typography>{otPreAuth.LBL_PRINT}</Typography>
                                </Button>
                            </Grid>

                            <Grid item xs={2}>
                                <Button className="otSpecialBtn" disableElevation disabled={!otPreAuth.selectedEmployee.trim()} fullWidth onClick={this.handleClickSubmitBtn} variant="contained">
                                    <Typography>{otPreAuth.LBL_SUBMIT}</Typography>
                                </Button>
                            </Grid>

                            <Grid item xs={2}>
                                <Button className="otSpecialBtn" disableElevation fullWidth onClick={this.handleClickNextEmployeeBtn} variant="contained">
                                    <Typography>{otPreAuth.LBL_NEXT_EMPLOYEE}</Typography>
                                </Button>
                            </Grid>
                        </Grid>
                    </Grid>
                </Grid>
            </Paper>
        )
    }

    OTPreAuthorizationPage = () => {
        return (
            <Box p={1}>
                <Grid container spacing={1}>
                    <Grid item xs={12}>
                        {this.PreAuthorizationLabelSection()}
                    </Grid>

                    <Grid item xs={12}>
                        {this.PreAuthorizationSection()}
                    </Grid>
                </Grid>
            </Box >
        )
    }

    render() {
        const { otPreAuth } = this.props;
        return (
            <div className="fullWidth">
                <Grid className="invisibleWhilePrint" container justifyContent="center">
                    <Grid item lg={10} md={12} sm={12} xs={12}>
                        {this.OTPreAuthorizationPage()}
                    </Grid>
                </Grid>

                <Box className="printPreview">
                    {Parser(otPreAuth.previewContent)}
                </Box>

                <ConfirmationPopup
                    confirmationPopupHeading={otPreAuth.confirmationPopupHeading}
                    confirmationPopupMessage={otPreAuth.confirmationPopupMessage}
                    confirmationPopupNoBtnTxt={otPreAuth.confirmationPopupNoBtnTxt}
                    confirmationPopupYesBtnTxt={otPreAuth.confirmationPopupYesBtnTxt}
                    isConfirmationPopupOpen={otPreAuth.isConfirmationPopupOpen}
                    onHandleConfirmationPopupNoBtn={this.handleConfirmationPopupNoBtn}
                    onHandleConfirmationPopupYesBtn={this.handleConfirmationPopupYesBtn}
                />

                <SuccessPopup
                    isSuccessPopupOpen={otPreAuth.isSuccessPopupOpen}
                    onHandleSuccessPopupOkBtn={this.handleSuccessPopupOkBtn}
                    successPopupHeading={otPreAuth.successPopupHeading}
                    successPopupMessage={otPreAuth.successPopupMessage}
                    successPopupOkBtnTxt={otPreAuth.successPopupOkBtnTxt}
                />

                <ErrorPopup
                    errorPopupHeading={otPreAuth.errorPopupHeading}
                    errorPopupMessage={otPreAuth.errorPopupMessage}
                    errorPopupOkBtnTxt={otPreAuth.errorPopupOkBtnTxt}
                    isErrorPopupOpen={otPreAuth.isErrorPopupOpen}
                    onHandleErrorPopupOkBtn={this.handleErrorPopupOkBtn}
                />

                <WarningPopup
                    isWarningPopupOpen={otPreAuth.isWarningPopupOpen}
                    onHandleWarningPopupOkBtn={this.handleWarningPopupOkBtn}
                    warningPopupHeading={otPreAuth.warningPopupHeading}
                    warningPopupMessage={otPreAuth.warningPopupMessage}
                    warningPopupOkBtnTxt={otPreAuth.warningPopupOkBtnTxt}
                />

                <InfoPopup
                    infoPopupHeading={otPreAuth.infoPopupHeading}
                    infoPopupMessage={otPreAuth.infoPopupMessage}
                    infoPopupOkBtnTxt={otPreAuth.infoPopupOkBtnTxt}
                    isInfoPopupOpen={otPreAuth.isInfoPopupOpen}
                    onHandleInfoPopupOkBtn={this.handleInfoPopupOkBtn}
                />
            </div >
        );
    }
}

const mapStateToProps = (state: any) => {
    const app = state.app;
    const otPreAuth = state.otPreAuth;
    return {
        app: app,
        otPreAuth: otPreAuth,
    };
};

const mapDispatchToProps = {
    setStateVariable,
    updateStateVariables,
    GetScreenTextValues,
    GetOTPreAuthorizationData,
    GetOTPreAuthPrintContent,
    UpdateOTPreAuthorizationData,
};

const connector = connect(mapStateToProps, mapDispatchToProps);

type PropsFromRedux = ConnectedProps<typeof connector>;

type Props = PropsFromRedux & {
    readonly history: any;
};

export default connector(OTPreAuthorizationPage);