import CloseIcon from '@mui/icons-material/Close';
import { Avatar, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, Typography } from "@mui/material";
import HTMLReactParser from "html-react-parser";
import React from "react";
import errorIcon from "../../assets/errorAlertIcon.png";

class ErrorPopup extends React.Component<Props> {

    shouldComponentUpdate() {
        return true;
    }

    render() {
        const { errorPopupHeading, errorPopupMessage, errorPopupOkBtnTxt, onHandleErrorPopupOkBtn, isErrorPopupOpen } = this.props;

        return (
            <Dialog className="messagePopupClass" fullWidth maxWidth="xs" open={isErrorPopupOpen}>
                <DialogTitle>
                    <Grid alignItems="center" container spacing={1}>
                        <Grid item>
                            <Avatar alt="error" className="popupIcon" src={errorIcon} />
                        </Grid>

                        <Grid item>
                            <Typography>{errorPopupHeading}</Typography>
                        </Grid>

                        <Grid className="crossIcon" item ml="auto">
                            <IconButton
                                id="crossIcon"
                                onClick={onHandleErrorPopupOkBtn}
                            >
                                <CloseIcon />
                            </IconButton>
                        </Grid>
                    </Grid>
                </DialogTitle>

                <DialogContent>
                    <Grid container>
                        <Grid className="textalignCenter" item xs={12}>
                            <Typography>
                                {HTMLReactParser(errorPopupMessage === undefined || errorPopupMessage === null
                                    ? ""
                                    : errorPopupMessage)}
                            </Typography>
                        </Grid>
                    </Grid>
                </DialogContent>

                <DialogActions>
                    <Button className="alertBtnCustomized" disableElevation onClick={onHandleErrorPopupOkBtn} variant="contained">{errorPopupOkBtnTxt}</Button>
                </DialogActions>
            </Dialog>
        );
    }
}

type Props = {
    readonly errorPopupHeading: string;
    readonly errorPopupMessage: string;
    readonly errorPopupOkBtnTxt: string;
    readonly isErrorPopupOpen: boolean;
    readonly onHandleErrorPopupOkBtn: any;
};

export default ErrorPopup;