import CloseIcon from '@mui/icons-material/Close';
import { Avatar, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, Typography } from "@mui/material";
import HTMLReactParser from "html-react-parser";
import React from "react";
import infoIcon from "../../assets/infoIcon.png";

class InfoPopup extends React.Component<Props> {

    shouldComponentUpdate() {
        return true;
    }

    render() {
        const { infoPopupHeading, infoPopupMessage, infoPopupOkBtnTxt, onHandleInfoPopupOkBtn, isInfoPopupOpen } = this.props;

        return (
            <Dialog className="messagePopupClass" fullWidth maxWidth="xs" open={isInfoPopupOpen}>
                <DialogTitle>
                    <Grid alignItems="center" container spacing={1}>
                        <Grid item>
                            <Avatar alt="info" className="popupIcon" src={infoIcon} />
                        </Grid>

                        <Grid item>
                            <Typography>{infoPopupHeading}</Typography>
                        </Grid>

                        <Grid className="crossIcon" item ml="auto">
                            <IconButton
                                id="crossIcon"
                                onClick={onHandleInfoPopupOkBtn}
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
                                {HTMLReactParser(infoPopupMessage === undefined || infoPopupMessage === null
                                    ? ""
                                    : infoPopupMessage)}
                            </Typography>
                        </Grid>
                    </Grid>
                </DialogContent>

                <DialogActions>
                    <Button className="alertBtnCustomized" disableElevation onClick={onHandleInfoPopupOkBtn} variant="contained">{infoPopupOkBtnTxt}</Button>
                </DialogActions>
            </Dialog>
        );
    }
}

type Props = {
    readonly infoPopupHeading: string;
    readonly infoPopupMessage: string;
    readonly infoPopupOkBtnTxt: string;
    readonly isInfoPopupOpen: boolean;
    readonly onHandleInfoPopupOkBtn: any;
};

export default InfoPopup;