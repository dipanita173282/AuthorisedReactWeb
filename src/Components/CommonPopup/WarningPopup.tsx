import React from "react";
import CloseIcon from '@mui/icons-material/Close';
import { Avatar, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, Typography } from "@mui/material";
import HTMLReactParser from "html-react-parser";
import warningIcon from "../../assets/warning.jpg";

class WarningPopup extends React.Component<Props> {

    shouldComponentUpdate() {
        return true;
    }

    render() {
        const { warningPopupHeading, warningPopupMessage, warningPopupOkBtnTxt, onHandleWarningPopupOkBtn, isWarningPopupOpen } = this.props;

        return (
            <Dialog className="messagePopupClass" fullWidth maxWidth="xs" open={isWarningPopupOpen}>
                <DialogTitle>
                    <Grid alignItems="center" container spacing={1}>
                        <Grid item>
                            <Avatar alt="warning" className="popupIcon" src={warningIcon} />
                        </Grid>

                        <Grid item>
                            <Typography>{warningPopupHeading}</Typography>
                        </Grid>

                        <Grid className="crossIcon" item ml="auto">
                            <IconButton
                                id="crossIcon"
                                onClick={onHandleWarningPopupOkBtn}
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
                                {HTMLReactParser(warningPopupMessage === undefined || warningPopupMessage === null
                                    ? ""
                                    : warningPopupMessage)}
                            </Typography>
                        </Grid>
                    </Grid>
                </DialogContent>

                <DialogActions>
                    <Button className="alertBtnCustomized" disableElevation onClick={onHandleWarningPopupOkBtn} variant="contained">{warningPopupOkBtnTxt}</Button>
                </DialogActions>
            </Dialog>
        );
    }
}

type Props = {
    readonly isWarningPopupOpen: boolean;
    readonly onHandleWarningPopupOkBtn: any;
    readonly warningPopupHeading: string;
    readonly warningPopupMessage: string;
    readonly warningPopupOkBtnTxt: string;
};

export default WarningPopup;