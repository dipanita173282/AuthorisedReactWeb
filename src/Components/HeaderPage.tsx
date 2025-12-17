import React from "react";
import { connect, ConnectedProps } from "react-redux";
import { withRouter } from "react-router-dom";
import { updateStateVariables } from "../AppAction";

class HeaderPage extends React.Component<Props> {

    componentDidMount() {
        const { history } = this.props;
        if (!sessionStorage.getItem("EmpDetails")) {
            history.push('/login');
        }
    }

    shouldComponentUpdate() {
        return true;
    }

    render() {
        return (null);
    }
}

const mapStateToProps = (state: any) => {
    const app = state.app;
    return {
        app: app,
    };
};

const mapDispatchToProps = {
    updateStateVariables,
};

const connector = connect(mapStateToProps, mapDispatchToProps);

type PropsFromRedux = ConnectedProps<typeof connector>;

type Props = PropsFromRedux & {
    readonly history: any;
};

export default withRouter(connector(HeaderPage));