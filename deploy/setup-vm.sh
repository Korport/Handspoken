#!/bin/bash
# Run once on a fresh Ubuntu 22.04+ Azure VM.
# Usage: bash setup-vm.sh

set -e

echo "=== Handspoken VM Setup ==="

# 1. Update system
sudo apt-get update -y
sudo apt-get upgrade -y

# 2. Install Docker
sudo apt-get install -y ca-certificates curl gnupg
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update -y
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# 3. Add current user to docker group
sudo usermod -aG docker $USER
echo "NOTE: Log out and back in for the docker group to take effect, or run: newgrp docker"

# 4. Clone repo
REPO_URL=${1:-"https://github.com/YOUR_GITHUB_USERNAME/handspoken.git"}
if [ ! -d "$HOME/handspoken" ]; then
  git clone "$REPO_URL" ~/handspoken
else
  echo "Repo already cloned at ~/handspoken"
fi

# 5. Set up .env
if [ ! -f ~/handspoken/.env ]; then
  cp ~/handspoken/.env.example ~/handspoken/.env
  echo ""
  echo "===> ACTION REQUIRED: Edit ~/handspoken/.env and add your GIPHY_API_KEY and DOMAIN"
  echo "     nano ~/handspoken/.env"
fi

# 6. Azure NSG reminder
echo ""
echo "===> AZURE PORTAL: Open inbound ports 80 and 443 in the VM's Network Security Group (NSG)."
echo "     This is NOT handled by this script — go to:"
echo "     Azure Portal → VM → Networking → Add inbound port rules: 80 (HTTP) and 443 (HTTPS)"
echo ""

# 7. UFW (optional, since Azure NSG is the primary firewall)
sudo apt-get install -y ufw
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw --force enable

echo ""
echo "=== Setup complete ==="
echo "Next steps:"
echo "  1. Edit ~/handspoken/.env with your GIPHY_API_KEY and DOMAIN"
echo "  2. Ensure ports 80/443 are open in Azure NSG"
echo "  3. Point your DNS A record to this VM's public IP"
echo "  4. Run: cd ~/handspoken && docker compose up -d"
