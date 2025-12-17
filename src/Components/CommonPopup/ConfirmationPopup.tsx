import React from "react";
import CloseIcon from '@mui/icons-material/Close';
import { Avatar, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, Typography } from "@mui/material";
import HTMLReactParser from "html-react-parser";
import confirmIcon from "../../assets/confirmationpopupicon.png";

class ConfirmationPopup extends React.Component<Props> {

    shouldComponentUpdate() {
        return true;
    }

    render() {
        const { confirmationPopupHeading, confirmationPopupMessage, confirmationPopupNoBtnTxt, confirmationPopupYesBtnTxt, onHandleConfirmationPopupNoBtn, onHandleConfirmationPopupYesBtn, isConfirmationPopupOpen } = this.props;

        return (
            <Dialog className="messagePopupClass" fullWidth maxWidth="xs" open={isConfirmationPopupOpen}>
                <DialogTitle>
                    <Grid alignItems="center" container spacing={1}>
                        <Grid item>
                            <Avatar alt="confirmation" className="popupIcon" src={confirmIcon} />
                        </Grid>

                        <Grid item>
                            <Typography>{confirmationPopupHeading}</Typography>
                        </Grid>

                        <Grid className="crossIcon" item ml="auto">
                            <IconButton
                                id="crossIcon"
                                onClick={onHandleConfirmationPopupNoBtn}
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
                                {HTMLReactParser(confirmationPopupMessage === undefined || confirmationPopupMessage === null
                                    ? ""
                                    : confirmationPopupMessage)}
                            </Typography>
                        </Grid>
                    </Grid>
                </DialogContent>

                <DialogActions>
                    <Button className="alertBtnCustomized" disableElevation onClick={onHandleConfirmationPopupYesBtn} variant="contained">{confirmationPopupYesBtnTxt}</Button>

                    <Button className="alertBtnCustomized" disableElevation onClick={onHandleConfirmationPopupNoBtn} variant="contained">{confirmationPopupNoBtnTxt}</Button>
                </DialogActions>
            </Dialog>
        );
    }
}

type Props = {
    readonly confirmationPopupHeading: string;
    readonly confirmationPopupMessage: string;
    readonly confirmationPopupNoBtnTxt: string;
    readonly confirmationPopupYesBtnTxt: string;
    readonly isConfirmationPopupOpen: boolean;
    readonly onHandleConfirmationPopupNoBtn: any;
    readonly onHandleConfirmationPopupYesBtn: any;
};

export default ConfirmationPopup;