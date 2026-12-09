import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import API from "../services/api";

function CustomerDashboard() {
    const { logout } = useAuth();
    console.log("CUSTOMER DASHBOARD COMPONENT LOADED");
    const [organizations, setOrganizations] = useState([]);
    const [services, setServices] = useState([]);

    const [organizationId, setOrganizationId] = useState("");
    const [serviceId, setServiceId] = useState("");

    const [tokens, setTokens] = useState([]);
    const [currentToken, setCurrentToken] = useState(null);

    const [loading, setLoading] = useState(true);
    const [loadingTokens, setLoadingTokens] = useState(true);
    const [generating, setGenerating] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Fetch organizations
    useEffect(() => {
        const fetchOrganizations = async () => {
            try {
                const response = await API.get("/organizations");
                setOrganizations(response.data.organizations || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load organizations."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchOrganizations();
    }, []);

    // Fetch services when organization changes
    useEffect(() => {
        if (!organizationId) {
            setServices([]);
            setServiceId("");
            return;
        }

        const fetchServices = async () => {
            try {
                setServices([]);
                setServiceId("");

                const response = await API.get(
                    `/services?organizationId=${organizationId}`
                );

                setServices(response.data.services || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load services."
                );
            }
        };

        fetchServices();
    }, [organizationId]);

    // Fetch customer's token history
    const fetchMyTokens = async () => {
        setLoadingTokens(true);

        try {
            const response = await API.get("/tokens/my-tokens");
            setTokens(response.data.tokens || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your tokens."
            );
        } finally {
            setLoadingTokens(false);
        }
    };

  useEffect(() => {
    console.log("My Tokens useEffect started");
    fetchMyTokens();
}, []);

    // Generate a new token
    const handleGenerateToken = async () => {
        setError("");
        setMessage("");
        setCurrentToken(null);
        setGenerating(true);

        try {
            const response = await API.post("/tokens", {
                organizationId,
                serviceId
            });

            setCurrentToken(response.data.token);
            setMessage(response.data.message || "Token generated successfully.");

            // Refresh token history
            await fetchMyTokens();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to generate token."
            );
        } finally {
            setGenerating(false);
        }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case "waiting":
                return "waiting";
            case "called":
                return "called";
            case "serving":
                return "serving";
            case "completed":
                return "completed";
            case "cancelled":
                return "cancelled";
            case "skipped":
                return "skipped";
            default:
                return "";
        }
    };

    if (loading) {
        return <p style={{ padding: "30px" }}>Loading organizations...</p>;
    }

    return (
        <div
            style={{
                maxWidth: "900px",
                margin: "40px auto",
                padding: "24px",
                fontFamily: "Arial, sans-serif"
            }}
        >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
    <h1>Welcome to QUEueless</h1>
    <button onClick={logout}>Logout</button>
</div>

            <p>
                Generate your digital queue token without waiting in line.
            </p>

            {/* Token generation */}
            <section
                style={{
                    padding: "24px",
                    marginTop: "25px",
                    border: "1px solid #ddd",
                    borderRadius: "12px"
                }}
            >
                <h2>Generate Your Token</h2>

                <label>Choose Organization</label>

                <select
                    value={organizationId}
                    onChange={(e) => setOrganizationId(e.target.value)}
                    style={{
                        display: "block",
                        width: "100%",
                        padding: "12px",
                        margin: "12px 0 20px"
                    }}
                >
                    <option value="">Select organization</option>

                    {organizations.map((organization) => (
                        <option
                            key={organization._id}
                            value={organization._id}
                        >
                            {organization.name}
                        </option>
                    ))}
                </select>

                <label>Choose Service</label>

                <select
                    value={serviceId}
                    onChange={(e) => setServiceId(e.target.value)}
                    disabled={!organizationId || services.length === 0}
                    style={{
                        display: "block",
                        width: "100%",
                        padding: "12px",
                        margin: "12px 0 20px"
                    }}
                >
                    <option value="">Select service</option>

                    {services.map((service) => (
                        <option key={service._id} value={service._id}>
                            {service.name} ({service.averageServiceTime} min)
                        </option>
                    ))}
                </select>

                <button
                    onClick={handleGenerateToken}
                    disabled={!organizationId || !serviceId || generating}
                    style={{
                        padding: "12px 24px",
                        cursor: generating ? "not-allowed" : "pointer"
                    }}
                >
                    {generating ? "Generating..." : "Generate Token"}
                </button>

                {error && (
                    <p style={{ color: "red" }}>{error}</p>
                )}

                {message && (
                    <p style={{ color: "green" }}>{message}</p>
                )}

                {currentToken && (
                    <div
                        style={{
                            marginTop: "24px",
                            padding: "20px",
                            border: "1px solid #ddd",
                            borderRadius: "12px"
                        }}
                    >
                        <h2>Your Token: {currentToken.tokenNumber}</h2>
                        <p>Queue Position: {currentToken.queuePosition}</p>
                        <p>
                            Estimated Wait: {currentToken.estimatedWaitTime} minutes
                        </p>
                        <p>Status: {currentToken.status}</p>
                    </div>
                )}
            </section>

            {/* My Tokens */}
            <section style={{ marginTop: "35px" }}>
                <h2>My Tokens</h2>
                <p>Track all your previously generated queue tokens.</p>

                {loadingTokens ? (
                    <p>Loading your tokens...</p>
                ) : tokens.length === 0 ? (
                    <p>You haven't generated any tokens yet.</p>
                ) : (
                    <div style={{ overflowX: "auto" }}>
                        <table
                            style={{
                                width: "100%",
                                borderCollapse: "collapse",
                                marginTop: "20px"
                            }}
                        >
                            <thead>
                                <tr style={{ background: "#f1f5f9" }}>
                                    <th style={cellStyle}>Token</th>
                                    <th style={cellStyle}>Organization</th>
                                    <th style={cellStyle}>Service</th>
                                    <th style={cellStyle}>Position</th>
                                    <th style={cellStyle}>Wait Time</th>
                                    <th style={cellStyle}>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {tokens.map((token) => (
                                    <tr key={token._id}>
                                        <td style={cellStyle}>
                                            <strong>{token.tokenNumber}</strong>
                                        </td>

                                        <td style={cellStyle}>
                                            {token.organization?.name || "N/A"}
                                        </td>

                                        <td style={cellStyle}>
                                            {token.service?.name || "N/A"}
                                        </td>

                                        <td style={cellStyle}>
                                            {token.queuePosition ?? "N/A"}
                                        </td>

                                        <td style={cellStyle}>
                                            {token.estimatedWaitTime ?? 0} min
                                        </td>

                                        <td style={cellStyle}>
                                            <span
                                                style={{
                                                    padding: "5px 10px",
                                                    borderRadius: "20px",
                                                    background:
                                                        token.status === "completed"
                                                            ? "#dcfce7"
                                                            : token.status === "waiting"
                                                            ? "#fef3c7"
                                                            : token.status === "serving"
                                                            ? "#dbeafe"
                                                            : "#f1f5f9",
                                                    color:
                                                        token.status === "completed"
                                                            ? "#166534"
                                                            : token.status === "waiting"
                                                            ? "#92400e"
                                                            : token.status === "serving"
                                                            ? "#1d4ed8"
                                                            : "#334155"
                                                }}
                                            >
                                                {token.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <button
                    onClick={fetchMyTokens}
                    disabled={loadingTokens}
                    style={{
                        marginTop: "18px",
                        padding: "10px 18px",
                        cursor: "pointer"
                    }}
                >
                    {loadingTokens ? "Refreshing..." : "Refresh Tokens"}
                </button>
            </section>
        </div>
    );
}

const cellStyle = {
    padding: "14px",
    borderBottom: "1px solid #ddd",
    textAlign: "left",
    whiteSpace: "nowrap"
};

export default CustomerDashboard;
