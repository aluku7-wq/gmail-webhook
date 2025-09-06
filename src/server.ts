import app from "./app";
import ngrok from "ngrok";
import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT;

// create server instance

const server = app.listen(PORT, () => {
  console.log(`server is running at http://localhost:${PORT}`);
});

server.on("listening", () => {
  console.log("✅ Server is fully ready, starting ngrok tunnel...");

  startNgrokTunnel();
});

async function startNgrokTunnel() {
  try {
    console.log("🔗 Attempting to connect to custom domain...");

    const url = await ngrok.connect({
      addr: PORT, // Use port number directly
      authtoken: process.env.NGROK_AUTH_TOKEN,
      hostname: "loving-extremely-python.ngrok-free.app", // Use hostname instead of domain
      region: "eu", // Specify region for better performance
      onStatusChange: (status) => {
        console.log(`📊 Ngrok status: ${status}`);
      },
    });

    console.log(`🌐 Ngrok tunnel established at ${url}`);
    console.log(`🔗 Forwarding: ${url} -> http://localhost:${PORT}`);

    // Verify if custom domain was actually used
    if (url.includes("loving-extremely-python")) {
      console.log("✅ Successfully bound to custom domain!");
    } else {
      console.log("⚠️  Using random domain instead of custom one");
      console.log(
        "💡 Upgrade to paid plan for custom domains: https://ngrok.com/pricing"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      console.error(
        "❌ Error starting ngrok with custom domain:",
        error.message
      );
    } else {
      console.error("❌ Error starting ngrok with custom domain:", error);
    }

    // Fallback to random URL if custom domain fails
    try {
      console.log("🔄 Falling back to random ngrok URL...");
      const fallbackUrl = await ngrok.connect({
        addr: PORT,
        authtoken: process.env.NGROK_AUTH_TOKEN,
      });
      console.log(`🌐 Fallback tunnel established at ${fallbackUrl}`);
    } catch (fallbackError) {
      if (fallbackError instanceof Error) {
        console.error(
          "❌ Failed to establish fallback tunnel:",
          fallbackError.message
        );
      } else {
        console.error("❌ Failed to establish fallback tunnel:", fallbackError);
      }
      console.log("💡 Make sure your ngrok auth token is valid in .env file");
    }
  }
}

// Graceful shutdown handling
process.on("SIGINT", async () => {
  console.log("\n🛑 Shutting down gracefully...");
  try {
    await ngrok.kill();
    console.log("✅ Ngrok tunnel stopped");
  } catch (error) {
    if (error instanceof Error) {
      console.log("⚠️  Error stopping ngrok:", error.message);
    } else {
      console.log("⚠️  Error stopping ngrok:", error);
    }
  }

  server.close(() => {
    console.log("✅ HTTP server stopped");
    process.exit(0);
  });
});
