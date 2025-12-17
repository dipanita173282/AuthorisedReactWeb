import CloseIcon from '@mui/icons-material/Close';
import { Avatar, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, Typography } from "@mui/material";
import HTMLReactParser from "html-react-parser";
import React from "react";
import successIcon from "../../assets/successIcon.png";

class SuccessPopup extends React.Component<Props> {

    shouldComponentUpdate() {
        return true;
    }

    render() {
        const { successPopupHeading, successPopupMessage, successPopupOkBtnTxt, onHandleSuccessPopupOkBtn, isSuccessPopupOpen } = this.props;

        return (
            <Dialog className="messagePopupClass" fullWidth maxWidth="xs" open={isSuccessPopupOpen}>
                <DialogTitle>
                    <Grid alignItems="center" container spacing={1}>
                        <Grid item>
                            <Avatar alt="success" className="popupIcon" src={successIcon} />
                        </Grid>

                        <Grid item>
                            <Typography>{successPopupHeading}</Typography>
                        </Grid>

                        <Grid className="crossIcon" item ml="auto">
                            <IconButton
                                id="crossIcon"
                                onClick={onHandleSuccessPopupOkBtn}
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
                                {HTMLReactParser(successPopupMessage === undefined || successPopupMessage === null
                                    ? ""
                                    : successPopupMessage)}
                            </Typography>
                        </Grid>
                    </Grid>
                </DialogContent>

                <DialogActions>
                    <Button className="alertBtnCustomized" disableElevation onClick={onHandleSuccessPopupOkBtn} variant="contained">{successPopupOkBtnTxt}</Button>
                </DialogActions>
            </Dialog>
        );
    }
}

type Props = {
    readonly isSuccessPopupOpen: boolean;
    readonly onHandleSuccessPopupOkBtn: any;
    readonly successPopupHeading: string;
    readonly successPopupMessage: string;
    readonly successPopupOkBtnTxt: string;
};

export default SuccessPopup;