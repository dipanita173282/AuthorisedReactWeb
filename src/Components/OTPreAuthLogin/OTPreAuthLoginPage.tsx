import CloseIcon from '@mui/icons-material/Close';
import LockIcon from '@mui/icons-material/Lock';
import PersonIcon from '@mui/icons-material/Person';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { Avatar, Button, Dialog, DialogContent, DialogTitle, Grid, IconButton, InputAdornment, Paper, TextField, Typography } from "@mui/material";
import React from "react";
import { ConnectedProps, connect } from "react-redux";
import { setStateVariable, updateStateVariables } from "../../AppAction";
import { APP_SETSTATE } from "../../AppActionType";
import appLogo from "../../assets/appLogo.png";
import CommonUtility from '../../Utility/CommonUtility';
import ConfirmationPopup from '../CommonPopup/ConfirmationPopup';
import ErrorPopup from "../CommonPopup/ErrorPopup";
import InfoPopup from '../CommonPopup/InfoPopup';
import SuccessPopup from '../CommonPopup/SuccessPopup';
import WarningPopup from "../CommonPopup/WarningPopup";
import { GetScreenTextValues } from '../OTPreAuthorization/OTPreAuthorizationAction';
import './OTPreAuthLogin.css';
import { ForgetPassword, GetEmpNameNEmail, GetOTPreAuthorizationUserDetails, OTPreAuthorizationLogin } from './OTPreAuthLoginAction';
import { OTPREAUTH_LOGIN_PAGERESET, OTPREAUTH_LOGIN_SETSTATE } from "./OTPreAuthLoginActionType";

class OTPreAuthLoginPage extends React.Component<Props> {

    async componentDidMount() {
        const { setStateVariable } = this.props;
        sessionStorage.removeItem("EmpDetails");
        setStateVariable(APP_SETSTATE, "isShowBackdrop", true);
        await this.GetScreenTextValues().then(async () => {
            const { setStateVariable } = this.props;
            setStateVariable(APP_SETSTATE, "isShowBackdrop", false);
        });
    }

    shouldComponentUpdate() {
        return true;
    }

    componentWillUnmount() {
        const { updateStateVariables } = this.props;
        updateStateVariables(OTPREAUTH_LOGIN_PAGERESET);
    }

    commonUtility = new CommonUtility();

    // screen text api
    GetScreenTextValues = async () => {
        try {
            const { GetScreenTextValues } = this.props;
            const param = {
                "applicationAbbreviation": "PREAUTH",
                "languageId": 1,
                "screenId": 1
            };
            await GetScreenTextValues(param);
        } catch (error) {
            console.error("Error in OTPreAuthLoginPage.tsx > GetScreenTextValues: " + error);
        }
    }

    GetOTPreAuthorizationUserDetails = async () => {
        try {
            const { otPreAuthLogin, GetOTPreAuthorizationUserDetails } = this.props;
            const param = {
                "userID": this.commonUtility.aesEcncrypt(otPreAuthLogin.loginEmpID),
                "userPassword": ""
            };
            await GetOTPreAuthorizationUserDetails(param);
        } catch (error) {
            console.error("Error in OTPreAuthLoginPage.tsx > GetOTPreAuthorizationUserDetails: " + error);
        }
    }

    OTPreAuthorizationLogin = async () => {
        try {
            const { otPreAuthLogin, OTPreAuthorizationLogin } = this.props;
            const param = {
                "applicationAbbvr": "PREAUTH",
                "loggedInEmpID": this.commonUtility.aesEcncrypt(otPreAuthLogin.loginEmpID),
                "loggedInUserPassword": otPreAuthLogin.userAuthenticationDetails?.isPasswordRequired ? this.commonUtility.aesEcncrypt(otPreAuthLogin.loginEmpPassword) : ""
            };
            await OTPreAuthorizationLogin(param);
        } catch (error) {
            console.error("Error in OTPreAuthLoginPage.tsx > OTPreAuthorizationLogin: " + error);
        }
    }

    GetEmpNameNEmail = async () => {
        try {
            const { otPreAuthLogin, GetEmpNameNEmail } = this.props;
            const param = {
                "usrId": this.commonUtility.aesEcncrypt(otPreAuthLogin.loginEmpID.trim().split(" ").join("")).toString(),
                "usrFirstName": "",
                "usrLastName": "",
                "usrType": "E"
            };
            await GetEmpNameNEmail(param);
        } catch (error) {
            console.error("Error in OTPreAuthLoginPage.tsx > GetEmpNameNEmail: " + error);
        }
    }

    ForgetPassword = async () => {
        try {
            const { otPreAuthLogin, ForgetPassword } = this.props;
            const param = {
                "applicationID": otPreAuthLogin.applicationID,
                "cmnUsrSgnUpWebUrl": otPreAuthLogin.iframeURL + "/#/",
                "passwordReset": true,
                "userID": this.commonUtility.aesEcncrypt(otPreAuthLogin.loginEmpID.trim().split(" ").join("")).toString(),
                "userType": "E"
            };
            await ForgetPassword(param);
        } catch (error) {
            console.error("Error in OTPreAuthLoginPage.tsx > ForgetPassword: " + error);
        }
    }

    handleOnBlurValidation = (e: any) => {
        const { otPreAuthLogin, setStateVariable } = this.props;
        const name = e.target.name;
        const value = e.target.value;

        if (name === "loginEmpPassword" && otPreAuthLogin.userAuthenticationDetails?.isPasswordRequired) {
            if (!value || !value?.trim()) {
                setStateVariable(OTPREAUTH_LOGIN_SETSTATE, name + "Err", true);
            }
            else {
                setStateVariable(OTPREAUTH_LOGIN_SETSTATE, name + "Err", false);
            }
        }
        else {
            if (!value || !value?.trim() || Object.keys(value).length === 0) {
                setStateVariable(OTPREAUTH_LOGIN_SETSTATE, name + "Err", true);
            }
            else {
                setStateVariable(OTPREAUTH_LOGIN_SETSTATE, name + "Err", false);
            }
        }
    }

    handleOnKeyDown = (e: any) => {
        const { otPreAuthLogin } = this.props;
        if ([13].includes(e.keyCode)) {
            if (e.target.name === "loginEmpID" && otPreAuthLogin.loginEmpID.trim()) {
                this.handleClickContinueBtn();
            }
            if (e.target.name === "loginEmpPassword" && otPreAuthLogin.loginEmpPassword.trim()) {
                this.handleClickLoginBtn();
            }
        }
    }

    handleChangeTextField = (e: any) => {
        const { setStateVariable, otPreAuthLogin } = this.props;
        const currentValue = ["loginEmpID"].includes(e.target.name) ? ((!isNaN(e.target.value) && !e.target.value.includes(".")) ? e.target.value.trim() : otPreAuthLogin[e.target.name]) : e.target.value;
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, e.target.name, currentValue);
        if (["loginEmpID"].includes(e.target.name)) {
            setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "loginEmpIDHelperTxt", "");
        }
    }

    handleErrorPopupOpen = (msg: string) => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "isErrorPopupOpen", true);
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "errorPopupMessage", msg);
    }

    handleInfoPopupOpen = (msg: string) => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "isInfoPopupOpen", true);
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "infoPopupMessage", msg);
    }

    handleSuccessPopupOkBtn = () => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "isSuccessPopupOpen", false);
    };

    handleErrorPopupOkBtn = () => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "isErrorPopupOpen", false);
    };

    handleWarningPopupOkBtn = () => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "isWarningPopupOpen", false);
    };

    handleInfoPopupOkBtn = () => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "isInfoPopupOpen", false);
    };

    handleConfirmationPopupYesBtn = async () => {
        //
    }

    handleConfirmationPopupNoBtn = () => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "isConfirmationPopupOpen", false);
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "confirmationOpenedFrom", "");
    }

    handleMouseDownPassword = () => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "isShowPassword", true);
    }

    handleMouseUpPassword = () => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "isShowPassword", false);
    }

    handleClickBackBtn = () => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "isAuthenticated", false);
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "userAuthenticationDetails", null);
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "loginEmpName", "");
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "loginEmpPassword", "");
    }

    handleClickLoginBtn = async () => {
        const { setStateVariable } = this.props;
        setStateVariable(APP_SETSTATE, "isShowBackdrop", true);
        await this.OTPreAuthorizationLogin().then(() => {
            const { otPreAuthLogin, history, setStateVariable } = this.props;
            setStateVariable(APP_SETSTATE, "isShowBackdrop", false);
            if (otPreAuthLogin.responseIsSuccess) {
                const strData = JSON.stringify(otPreAuthLogin.userAuthenticationDetails);
                sessionStorage.setItem("EmpDetails", strData);
                history.push('/');
            }
            else {
                this.handleErrorPopupOpen(otPreAuthLogin.responseMessage);
            }
        })
    }

    handleClickContinueBtn = async () => {
        const { setStateVariable } = this.props;
        setStateVariable(APP_SETSTATE, "isShowBackdrop", true);
        await this.GetOTPreAuthorizationUserDetails().then(() => {
            const { otPreAuthLogin, setStateVariable } = this.props;
            setStateVariable(APP_SETSTATE, "isShowBackdrop", false);
            if (!otPreAuthLogin.responseIsSuccess) {
                setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "loginEmpIDHelperTxt", otPreAuthLogin.responseMessage);
            }
        })
    }

    handleNewRegBtnClicked = () => {
        this.handleOpenNewRegPopup();
    }

    handleOpenNewRegPopup = () => {
        const { otPreAuthLogin, setStateVariable } = this.props;
        const iframeURLOpen = otPreAuthLogin.iframeURL + '/#/?appid=' + otPreAuthLogin.applicationID + '?utype=E?userid=""?userName=""?route=E';
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "iframeURLOpen", iframeURLOpen);
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "isOpenRegistrationPopup", true);
    }

    handleCloseNewRegPopup = () => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "iframeURLOpen", "");
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "isOpenRegistrationPopup", false);
    }

    openResetPasswordPopup = async () => {
        const { otPreAuthLogin, setStateVariable } = this.props;
        const iframeURLOpen = otPreAuthLogin.iframeURL + '/#/?appid=' + otPreAuthLogin.applicationID + '?utype=E?userid=' + this.commonUtility.aesEcncrypt(otPreAuthLogin.loginEmpID.trim().split(" ").join("")) + '?userName=""?route=C';
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "iframeURLOpen", iframeURLOpen);
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "isOpenForgetPswrdPopup", true);
    }

    handleCloseResetPasswordPopup = () => {
        const { setStateVariable } = this.props;
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "iframeURLOpen", "");
        setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "isOpenForgetPswrdPopup", false);
    }

    handleForgotPasswordBtnClicked = async () => {
        const { otPreAuthLogin, setStateVariable } = this.props;
        if (otPreAuthLogin.loginEmpID.trim() !== "") {
            setStateVariable(APP_SETSTATE, "isShowBackdrop", true);
            setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "loginEmpIDErr", false);
            await this.ForgetPassword().then(() => {
                const { otPreAuthLogin, setStateVariable } = this.props;
                setStateVariable(APP_SETSTATE, "isShowBackdrop", false);
                if (otPreAuthLogin.responseIsSuccess) {
                    this.handleInfoPopupOpen(otPreAuthLogin.responseMessage);
                }
                else {
                    this.handleErrorPopupOpen(otPreAuthLogin.responseMessage);
                }
            })
        }
        else {
            setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "loginEmpIDErr", true);
            this.handleErrorPopupOpen(otPreAuthLogin.LBL_EMPID_MAND);
        }
    }

    handleClickChangePasswordLink = async () => {
        const { otPreAuthLogin, setStateVariable } = this.props;
        if (otPreAuthLogin.loginEmpID.trim() !== "") {
            setStateVariable(APP_SETSTATE, "isShowBackdrop", true);
            setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "loginEmpIDErr", false);
            await this.GetEmpNameNEmail().then(async () => {
                const { otPreAuthLogin, setStateVariable } = this.props;
                setStateVariable(APP_SETSTATE, "isShowBackdrop", false);
                if (otPreAuthLogin.responseIsSuccess) {
                    await this.openResetPasswordPopup();
                }
                else {
                    this.handleErrorPopupOpen(otPreAuthLogin.LBL_INVALID_EMPID);
                }
            })
        }
        else {
            setStateVariable(OTPREAUTH_LOGIN_SETSTATE, "loginEmpIDErr", true);
            this.handleErrorPopupOpen(otPreAuthLogin.LBL_EMPID_MAND);
        }
    }

    NewRegistrationPopup = () => {
        const { otPreAuthLogin } = this.props;
        return (
            <Dialog aria-labelledby="previewPopupDialogTitle" className="NewRgisterPopupLayout" open={otPreAuthLogin.isOpenRegistrationPopup}>
                <DialogTitle className="dialogTitleClassForPopupCustomized" id="NewRegDialogTitle">
                    <Grid alignItems="center" container>
                        <Grid item>
                            <Avatar alt="" className="popupIcon" src={appLogo} />
                        </Grid>

                        <Grid item xs>
                            <Typography className="commonPopupHeaderTextClass">{otPreAuthLogin.LBL_NEWREG_TITLE}</Typography>
                        </Grid>

                        <Grid item>
                            <IconButton aria-label="close" onClick={this.handleCloseNewRegPopup} >
                                <CloseIcon />
                            </IconButton>
                        </Grid>
                    </Grid>
                </DialogTitle>

                <DialogContent className="containerUserRegn">
                    <iframe className="responsive-iframeNewRegn" scrolling="auto" src={otPreAuthLogin.iframeURLOpen} title="JCBOE User Registration" />
                </DialogContent>
            </Dialog>
        )
    }

    ChangePasswordPopup = () => {
        const { otPreAuthLogin } = this.props;
        return (
            <Dialog aria-labelledby="previewPopupDialogTitle" className="NewRgisterPopupLayout" open={otPreAuthLogin.isOpenForgetPswrdPopup}>
                <DialogTitle className="dialogTitleClassForPopupCustomized" id="ChngPswrdDialogTitle">
                    <Grid alignItems="center" container>
                        <Grid item>
                            <Avatar alt="" className="popupIcon" src={appLogo} />
                        </Grid>

                        <Grid item xs>
                            <Typography className="commonPopupHeaderTextClass">
                                {otPreAuthLogin.employeeNameChngPswrd.trim() !== "" ?
                                    `${otPreAuthLogin.employeeNameChngPswrd} (${otPreAuthLogin.loginEmpID})` :
                                    otPreAuthLogin.LGN_LBL_CHNGPSWRD}
                            </Typography>
                        </Grid>

                        <Grid item>
                            <IconButton aria-label="close" className="crossiconInpopupPopup" onClick={this.handleCloseResetPasswordPopup} >
                                <CloseIcon />
                            </IconButton>
                        </Grid>
                    </Grid>
                </DialogTitle>

                <DialogContent className="containerUserRegn">
                    <iframe className="responsive-iframeNewRegn" scrolling="auto" src={otPreAuthLogin.iframeURLOpen} title="JCBOE Change Password" />
                </DialogContent>
            </Dialog>
        )
    }

    OTPreAuthLoginPage = () => {
        const { otPreAuthLogin } = this.props;
        const star = "*";
        return (
            <Grid alignItems="center" className="loginPageContainer" container justifyContent="center" spacing={1}>
                <Grid item>
                    <Paper className="loginPageLayout" elevation={24} sx={{ p: 3, m: 1 }}>
                        <Grid container spacing={1}>
                            <Grid item xs={12}>
                                <Grid alignItems="center" container>
                                    <Grid item>
                                        <Avatar alt="" className="loginIcon" src={appLogo} />
                                    </Grid>

                                    <Grid item xs>
                                        <Typography className="loginHeaderLbl">{otPreAuthLogin.LBL_LOGIN_HEADER}</Typography>
                                    </Grid>
                                </Grid>
                            </Grid>

                            <Grid item mt={1} xs={12}>
                                <Typography className="loginLbl">{otPreAuthLogin.LBL_LOGIN}</Typography>

                                <Typography className="loginDescLbl">{otPreAuthLogin.isAuthenticated ? otPreAuthLogin.LBL_ENTER_PASSWORD : otPreAuthLogin.LBL_ENTER_EMPID}</Typography>
                            </Grid>

                            {otPreAuthLogin.isAuthenticated ? (
                                <>
                                    <Grid item mt={1} xs={12}>
                                        <Grid container>
                                            <Grid item textAlign="left" xs={12}>
                                                <Typography className="labelStyle">
                                                    {otPreAuthLogin.LBL_NAME}

                                                    <span className='redAsterisk'>{star}</span>
                                                </Typography>
                                            </Grid>

                                            <Grid item xs={12}>
                                                <TextField
                                                    InputProps={{
                                                        startAdornment: (
                                                            <InputAdornment position="start">
                                                                <PersonIcon />
                                                            </InputAdornment>
                                                        ),
                                                    }}
                                                    className="loginFields"
                                                    disabled
                                                    fullWidth
                                                    name="loginEmpName"
                                                    size="small"
                                                    value={otPreAuthLogin.loginEmpName}
                                                />
                                            </Grid>
                                        </Grid>
                                    </Grid>

                                    <Grid item xs={12}>
                                        <Grid container>
                                            <Grid item textAlign="left" xs={12}>
                                                <Typography className="labelStyle">
                                                    {otPreAuthLogin.LBL_PASSWORD}

                                                    {otPreAuthLogin.userAuthenticationDetails?.isPasswordRequired ? <span className='redAsterisk'>{star}</span> : null}
                                                </Typography>
                                            </Grid>

                                            <Grid item xs={12}>
                                                <TextField
                                                    InputProps={{
                                                        startAdornment: (
                                                            <InputAdornment position="start">
                                                                <LockIcon />
                                                            </InputAdornment>
                                                        ),
                                                        endAdornment: (
                                                            <InputAdornment position="end">
                                                                <IconButton
                                                                    aria-label="toggle password visibility"
                                                                    disabled={!otPreAuthLogin.userAuthenticationDetails?.isPasswordRequired}
                                                                    edge="end"
                                                                    onMouseDown={this.handleMouseDownPassword}
                                                                    onMouseUp={this.handleMouseUpPassword}
                                                                >
                                                                    {otPreAuthLogin.isShowPassword ? <VisibilityOff /> : <Visibility />}
                                                                </IconButton>
                                                            </InputAdornment>
                                                        )
                                                    }}
                                                    className="loginFields"
                                                    disabled={!otPreAuthLogin.userAuthenticationDetails?.isPasswordRequired}
                                                    error={otPreAuthLogin.loginEmpPasswordErr}
                                                    fullWidth
                                                    name="loginEmpPassword"
                                                    onBlur={this.handleOnBlurValidation}
                                                    onChange={this.handleChangeTextField}
                                                    onKeyDown={this.handleOnKeyDown}
                                                    size="small"
                                                    type={otPreAuthLogin.isShowPassword ? "text" : "password"}
                                                    value={otPreAuthLogin.loginEmpPassword}
                                                />
                                            </Grid>
                                        </Grid>
                                    </Grid>
                                </>
                            ) : (
                                <Grid item mt={1} xs={12}>
                                    <Grid container>
                                        <Grid item textAlign="left" xs={12}>
                                            <Typography className="labelStyle">
                                                {otPreAuthLogin.LBL_EMP_ID}

                                                <span className='redAsterisk'>{star}</span>
                                            </Typography>
                                        </Grid>

                                        <Grid item xs={12}>
                                            <TextField
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <PersonIcon />
                                                        </InputAdornment>
                                                    ),
                                                }}
                                                className="loginFields"
                                                error={otPreAuthLogin.loginEmpIDErr}
                                                fullWidth
                                                helperText={otPreAuthLogin.loginEmpIDHelperTxt || " "}
                                                name="loginEmpID"
                                                onBlur={this.handleOnBlurValidation}
                                                onChange={this.handleChangeTextField}
                                                onKeyDown={this.handleOnKeyDown}
                                                size="small"
                                                value={otPreAuthLogin.loginEmpID}
                                            />
                                        </Grid>
                                    </Grid>
                                </Grid >
                            )}

                            {otPreAuthLogin.isAuthenticated ? (
                                <>
                                    <Grid item xs={6}>
                                        <Button
                                            className="loginBtnOutlinedClass"
                                            fullWidth
                                            onClick={this.handleClickBackBtn}
                                            variant="outlined"
                                        >
                                            <Typography>{otPreAuthLogin.LBL_BACK}</Typography>
                                        </Button>
                                    </Grid>

                                    <Grid item xs={6}>
                                        <Button
                                            className="loginBtnClass"
                                            color="success"
                                            disabled={otPreAuthLogin.userAuthenticationDetails?.isPasswordRequired && !otPreAuthLogin.loginEmpPassword.trim() ? true : false}
                                            fullWidth onClick={this.handleClickLoginBtn}
                                            variant="contained"
                                        >
                                            <Typography>{otPreAuthLogin.LBL_LOGIN_BTN}</Typography>
                                        </Button>
                                    </Grid>
                                </>
                            ) : (
                                <>
                                    <Grid item xs={12}>
                                        <Button className="loginBtnClass" color="success" disabled={!otPreAuthLogin.loginEmpID.trim()} fullWidth onClick={this.handleClickContinueBtn} variant="contained">
                                            <Typography>{otPreAuthLogin.LBL_CONTINUE}</Typography>
                                        </Button>
                                    </Grid>

                                    <Grid item mt={1} xs={12}>
                                        <Grid alignItems="center" container justifyContent="space-between" spacing={1}>
                                            <Grid item>
                                                <Button className="buttonlookLikeLink" onClick={this.handleNewRegBtnClicked}>{otPreAuthLogin.LGN_LBL_NEWREG}</Button>
                                            </Grid>

                                            <Grid item>
                                                <Button className="buttonlookLikeLink" disabled={otPreAuthLogin.isDisabledForgotPassword} onClick={this.handleForgotPasswordBtnClicked}>{otPreAuthLogin.LGN_LBL_FPASSWRD}</Button>
                                            </Grid>

                                            <Grid item>
                                                <Button className="buttonlookLikeLink" disabled={otPreAuthLogin.isDisabledChangePassword} onClick={this.handleClickChangePasswordLink}>{otPreAuthLogin.LGN_LBL_CHNGPSWRD}</Button>
                                            </Grid>
                                        </Grid>
                                    </Grid>
                                </>
                            )}
                        </Grid>
                    </Paper>
                </Grid>
            </Grid>
        )
    }

    render() {
        const { otPreAuthLogin } = this.props;
        return (
            <div className="fullWidth">
                <Grid container justifyContent="center">
                    <Grid item lg={12} md={12} sm={12} xs={12}>
                        {this.OTPreAuthLoginPage()}
                    </Grid>
                </Grid>

                {this.NewRegistrationPopup()}

                {this.ChangePasswordPopup()}

                <ConfirmationPopup
                    confirmationPopupHeading={otPreAuthLogin.confirmationPopupHeading}
                    confirmationPopupMessage={otPreAuthLogin.confirmationPopupMessage}
                    confirmationPopupNoBtnTxt={otPreAuthLogin.confirmationPopupNoBtnTxt}
                    confirmationPopupYesBtnTxt={otPreAuthLogin.confirmationPopupYesBtnTxt}
                    isConfirmationPopupOpen={otPreAuthLogin.isConfirmationPopupOpen}
                    onHandleConfirmationPopupNoBtn={this.handleConfirmationPopupNoBtn}
                    onHandleConfirmationPopupYesBtn={this.handleConfirmationPopupYesBtn}
                />

                <SuccessPopup
                    isSuccessPopupOpen={otPreAuthLogin.isSuccessPopupOpen}
                    onHandleSuccessPopupOkBtn={this.handleSuccessPopupOkBtn}
                    successPopupHeading={otPreAuthLogin.successPopupHeading}
                    successPopupMessage={otPreAuthLogin.successPopupMessage}
                    successPopupOkBtnTxt={otPreAuthLogin.successPopupOkBtnTxt}
                />

                <ErrorPopup
                    errorPopupHeading={otPreAuthLogin.errorPopupHeading}
                    errorPopupMessage={otPreAuthLogin.errorPopupMessage}
                    errorPopupOkBtnTxt={otPreAuthLogin.errorPopupOkBtnTxt}
                    isErrorPopupOpen={otPreAuthLogin.isErrorPopupOpen}
                    onHandleErrorPopupOkBtn={this.handleErrorPopupOkBtn}
                />

                <WarningPopup
                    isWarningPopupOpen={otPreAuthLogin.isWarningPopupOpen}
                    onHandleWarningPopupOkBtn={this.handleWarningPopupOkBtn}
                    warningPopupHeading={otPreAuthLogin.warningPopupHeading}
                    warningPopupMessage={otPreAuthLogin.warningPopupMessage}
                    warningPopupOkBtnTxt={otPreAuthLogin.warningPopupOkBtnTxt}
                />

                <InfoPopup
                    infoPopupHeading={otPreAuthLogin.infoPopupHeading}
                    infoPopupMessage={otPreAuthLogin.infoPopupMessage}
                    infoPopupOkBtnTxt={otPreAuthLogin.infoPopupOkBtnTxt}
                    isInfoPopupOpen={otPreAuthLogin.isInfoPopupOpen}
                    onHandleInfoPopupOkBtn={this.handleInfoPopupOkBtn}
                />
            </div >
        );
    }
}

const mapStateToProps = (state: any) => {
    const app = state.app;
    const otPreAuthLogin = state.otPreAuthLogin;
    return {
        app: app,
        otPreAuthLogin: otPreAuthLogin,
    };
};

const mapDispatchToProps = {
    setStateVariable,
    updateStateVariables,
    GetScreenTextValues,
    GetOTPreAuthorizationUserDetails,
    OTPreAuthorizationLogin,
    GetEmpNameNEmail,
    ForgetPassword
};

const connector = connect(mapStateToProps, mapDispatchToProps);

type PropsFromRedux = ConnectedProps<typeof connector>;

type Props = PropsFromRedux & {
    readonly history: any;
};

export default connector(OTPreAuthLoginPage);