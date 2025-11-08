#!/bin/bash

# Backend Environment Variables Setup Script
# Generated from Vly for Git Sync
# Run this script to set up your Convex backend environment variables

echo 'Setting up Convex backend environment variables...'

# Check if Convex CLI is installed
if ! command -v npx &> /dev/null; then
    echo 'Error: npx is not installed. Please install Node.js and npm first.'
    exit 1
fi

echo "Setting JWKS..."
npx convex env set "JWKS" -- "{\"keys\":[{\"use\":\"sig\",\"kty\":\"RSA\",\"n\":\"yzfgPbSOQPhQMv3Z3fjfJKzy_fXCLVRHaS_Ym5KXmXOexo32n23IZqHdclj9LNrbMcsmqPPMOTnqoVR6i851QItxdf4Yd4GI6H7QQAfzxVfYy58UXu9S4zv2IQ4EcP6UVIYFlgG1mrN1yJoUPMPU0bYdplWdJ_aI7PUS0w01VRjWOeT0xif0YQ975qbu-L3qODGlRQvzAYmwSH1qiBbWdi07VcgDVWXxGC--cgf23xJnj5OGi0CMIO1VizxHOe7WoYgNTopuKs5FBk2NVFnAFZ2Zp5ZVTfvqeHzrqLF9Qq8j4peJ2wD_l2tr9HgTcX9RVE08YS7vqmsU-iH7JV4cuQ\",\"e\":\"AQAB\"}]}"

echo "Setting JWT_PRIVATE_KEY..."
npx convex env set "JWT_PRIVATE_KEY" -- "-----BEGIN PRIVATE KEY----- MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDLN+A9tI5A+FAy /dnd+N8krPL99cItVEdpL9ibkpeZc57Gjfafbchmod1yWP0s2tsxyyao88w5Oeqh VHqLznVAi3F1/hh3gYjoftBAB/PFV9jLnxRe71LjO/YhDgRw/pRUhgWWAbWas3XI mhQ8w9TRth2mVZ0n9ojs9RLTDTVVGNY55PTGJ/RhD3vmpu74veo4MaVFC/MBibBI fWqIFtZ2LTtVyANVZfEYL75yB/bfEmePk4aLQIwg7VWLPEc57tahiA1Oim4qzkUG TY1UWcAVnZmnllVN++p4fOuosX1CryPil4nbAP+Xa2v0eBNxf1FUTTxhLu+qaxT6 IfslXhy5AgMBAAECggEABTxYzi4vNhRPuKiaquHlGeRM1Gc3DATuXBLsAUIbHsyA TDxPHNduwNotwurxBu1SlWtXASZa3iSUW3i6OYzlr3aIQ1J7HeUb+mV+BxBNYwm6 37AnDbUbzRf35O0gBys/9heH4FAF9kjmYXc6yz/+ZTLMe8Mb6/Ipn/VGeWKPO7R+ 250h2HCEAj3j6+4aOi7/Za24qyIBmQE6CFWXGkNa8AWleyL8Xb+nHWqKSW2sb4dm EPAAigbithPZLszMvYocJD4OboFMDqXg80/CyqcmMb9grMcF8FsHnNtp6Orqi+Bl JdGcmd7x3pA4v6ku1qsLJVgQBmvQCMA+CfyTeCGyqQKBgQDlopJoHCOmcdZ3Fes4 dti6mAoWKByy7LoYOGjAOPrH/GdfA6K/1dayZObzp3CqdkMVll6nm+JWzUDmcCsZ de7PioW80bFU2Y+nO2hUJV9h61p1d9AtyVjrXHtDhTe/OVqV0++oSlSOqf7hdoCL oNMzi5SU8I830WMDR//OGwI2bQKBgQDijNzT1gGB5iQlqsAV+xORUGM+BY8+aXAl vJlC2tQCcOQIBMBwpMcipCzdSwOSRc/piU4eOrtDW1IvLZEPFpOYqVy5xjHIl2Av FemHWoAJ4iiyTRTPJUa+if+RzRUAGIAj5SZqP2bQXfvEzi5WymXyg+7M0LIlYRAi 8fILk/+//QKBgBY9P2abywwUnEueMNCgGe9ASEHLErR1XrR3yhVLr2Xs2OoHxRxF Dmzqfr98KNopZ+fQT0x2OV5ktHNcy5/EnyM0bC1UNZNdGp98jmcP04P9Mh6MQvoc NONeaoWogjSfzlkSVHR89mF2rzuQqXRcV/f2/aXLAmPKgIdR0sFYNkelAoGBAKvG 2vnUXrg75FSbL6J7Cc85AMbaOE6+a8ZxRlQm0HI5Xu2ljLTcfBGMImh4pHCYdplA /vZ02eCssZgMGN0z5R3v7Nr/qGfMP6X0G2oB+OuFjA4F3C1kuktnH11R/wZfjWmq KoKNKEv9txT2sLQmKz7DQqIR68Hj4vRcN4cH5PeRAoGABIOOWjFgmCWTXbQBPn5B ssZe5MUsslvQ7dGMXF8zB0KNenVT5oSdLwNr889tmH3qj4LT4jCAMhCKJNZ5Hzks n9CWDhIE1hWRDkLuJtM0qC26LBrDLJ76muY6D+OxLUAEPx6dkHU+6+CEkgjqC5ID DC+whlxfkL44BIiF4Bwfmhk"

echo "Setting SITE_URL..."
npx convex env set "SITE_URL" -- "http://localhost:5173"

echo "Setting VLY_APP_NAME..."
npx convex env set "VLY_APP_NAME" -- "Unified Health Record"

echo "✅ All backend environment variables have been set!"
echo "You can now run: pnpm dev:backend"
