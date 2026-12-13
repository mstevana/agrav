# Installing, running and removing the AGRAV server

This guide assumes nothing. Every command is written out in full, with what you should see
after it.

**You do not need any of this just to play solo against bots.** That runs in the browser with
no server at all: **https://mstevana.github.io/agrav/agrav/**. You need a server to play online
against other people: rooms, room codes, the public room list.

The server is one Node.js program. It also serves the game pages, so the players' browsers need
nothing but its address. There are two ways to run it:

| | **A. Run it by hand** | **B. Install it as a service** |
|---|---|---|
| for | trying it; playing with people on your own Wi-Fi | a server other people reach over the internet |
| runs on | any Linux with `apt` (Ubuntu, Debian), or WSL on Windows | Ubuntu 22.04 or 24.04 with systemd (a server, or WSL) |
| runs | while its terminal window is open | all the time, starts at boot, restarts if it crashes |
| address | `http://your-computer:8080/agrav/` | `http://your-domain/agrav/`, and https once you add a certificate |
| sections | [0](#0-before-you-start), [A](#a-run-it-by-hand) | [0](#0-before-you-start), [B](#b-install-it-as-a-service) |

How to read the commands: type (or paste) each command into a terminal and press Enter, **one at
a time**, then check that you see what the guide says before going on. Lines that start with
`sudo` run as administrator and may ask for **your** password. Nothing appears on screen while you
type it, not even dots; that is normal. Type it and press Enter.

---

## 0. Before you start

### 0.1 Open a terminal

- **Linux with a desktop:** press `Ctrl` + `Alt` + `T`, or open "Terminal" from the applications menu.
- **A remote Linux server:** connect from your own computer with `ssh your-user@server-address`.
  Every command below then runs on the server.
- **Windows:** install WSL first (0.2). The terminal is then the "Ubuntu" app.

### 0.2 Windows only: install WSL and Ubuntu

WSL runs a real Ubuntu inside Windows. You need Windows 10 version 2004 (build 19041) or later, or
Windows 11.

1. Open the Start menu and type `PowerShell`. Right-click **Windows PowerShell** and choose
   **Run as administrator**, then answer **Yes**.
2. Type:
   ```powershell
   wsl --install -d Ubuntu-24.04
   ```
3. Restart Windows when it asks you to.
4. After the restart an Ubuntu window opens. If it does not, open the Start menu and launch
   **Ubuntu 24.04**. It asks you to create a **username** and a **password**. Choose them and
   remember the password: it is the one `sudo` asks for.
5. You now have an Ubuntu terminal. **From here on, every command goes in this Ubuntu window,
   not in PowerShell**, unless the guide says "in PowerShell".

### 0.3 Check which Linux you have

```sh
cat /etc/os-release
```
You should see a line like `PRETTY_NAME="Ubuntu 24.04.1 LTS"`. This guide is written for Ubuntu
22.04 and 24.04; Debian works the same way for part A. On a distribution without `apt` (Fedora,
Arch…) only the package-installing commands differ.

### 0.4 Check that you can use sudo

```sh
sudo true
```
It asks for your password and then prints **nothing**, which is success. If it says
`is not in the sudoers file`, your account cannot administer this machine: ask whoever manages it.

---

## A. Run it by hand

### A1. Install git, curl and Node.js 22

1. Refresh the list of available packages:
   ```sh
   sudo apt-get update
   ```
   It ends with `Reading package lists... Done`.
2. Install git and curl:
   ```sh
   sudo apt-get install -y ca-certificates curl git
   ```
3. See whether Node.js is already there, and which version:
   ```sh
   node -v
   ```
   - It prints `v22.` followed by anything, or a higher number such as `v24.1.0`: go straight to **A2**.
   - It prints `command not found`, or a lower version such as `v18.19.1` or `v20.11.0`: carry on
     with step 4. Ubuntu's own Node.js package is too old (18 on Ubuntu 24.04, 12 on 22.04), so
     install it from NodeSource, the source Node.js's own site points to for Ubuntu.
4. Download NodeSource's set-up script and run it:
   ```sh
   curl -fsSL https://deb.nodesource.com/setup_22.x -o nodesource_setup.sh
   sudo bash nodesource_setup.sh
   ```
   It adds NodeSource to the places `apt` installs from, and ends by suggesting
   `apt-get install nodejs`. (It writes four files, listed in [A8](#a8-remove-everything-from-part-a)
   so they can be removed later.)
5. Install Node.js:
   ```sh
   sudo apt-get install -y nodejs
   ```
6. Check:
   ```sh
   node -v
   npm -v
   ```
   The first prints `v22.` followed by anything; the second prints a version number such as `10.9.2`.
   You can delete the downloaded script: `rm nodesource_setup.sh`.

### A2. Download the game

```sh
cd ~
git clone https://github.com/mstevana/agrav.git
cd agrav
```
`git clone` ends with `Resolving deltas: 100%` or `done.` You are now inside the `agrav` folder.
`ls` lists, among others, `README.md`, `INSTALL.md`, `agrav`, `server` and `package.json`.

### A3. Install what the server needs

```sh
npm install --omit=dev
```
It ends with something like `added 2 packages in 1s`. (`--omit=dev` leaves out the tools that are
only used for the automated tests.)

### A4. Start the server

```sh
npm start
```
You should see a line like:
```
INFO  [server] listening on http://0.0.0.0:8080  (static root /home/you/agrav, data /home/you/agrav/data)
```
**The server is running for as long as this terminal stays open.** The window now belongs to the
server, so leave it open. For other commands, open a second terminal: on Windows, launch a second
"Ubuntu" window.

To check that it answers, type this in the **second** terminal:
```sh
curl -s http://localhost:8080/api/health
```
It prints a line starting with `{"ok":true`.

### A5. Play

- **On the same computer:** open a browser at **http://localhost:8080/agrav/**. On Windows, use
  any Windows browser with the same address; it reaches the server inside WSL.
- **On a phone or another computer on the same Wi-Fi:**
  - *Linux:* find this computer's address on the network:
    ```sh
    hostname -I
    ```
    Take the first number, for example `192.168.1.20`, and open `http://192.168.1.20:8080/agrav/`
    on the phone. If it does not load, check the firewall:
    ```sh
    sudo ufw status
    ```
    If it says `Status: active`, let the game through with `sudo ufw allow 8080/tcp`. If it
    says `inactive` or `command not found`, there is nothing to do.
  - *WSL:* `hostname -I` gives an address that only Windows can reach, not your phone. Follow
    [A7](#a7-wsl-only-let-phones-on-your-wi-fi-reach-the-server) first.
- Write `http://`, not `https://`. Use the server's own address too, **not** the GitHub Pages copy
  of the game: that page is served over https, and browsers will not let it connect to a server
  on plain http.
- In the menu, one player creates a room and the others join with its four-letter code or from the
  public list. Whoever created the room can add bots.

### A6. Stop, start again, change the port, update

- **Stop:** in the server's terminal, press `Ctrl` + `C`.
- **Start again:** `cd ~/agrav` then `npm start`.
- **Port 8080 already in use** (the error contains `EADDRINUSE`): either another copy is already
  running (close it), or start on another port, `PORT=3000 npm start`, and use `:3000` in the
  addresses.
- **Update to the latest version:** stop the server, then
  ```sh
  cd ~/agrav
  git pull
  npm install --omit=dev
  ```
  and start it again.
- Saved data (Scrap Rally careers) lives in `~/agrav/data`.

### A7. WSL only: let phones on your Wi-Fi reach the server

Inside WSL the server sits behind Windows, so Windows has to pass the connections through. There
are two ways: use the first on Windows 11, the second on Windows 10. You can skip this if you only
play on the Windows machine itself.

**Way 1, mirrored networking (Windows 11 version 22H2 or later):**

1. In **PowerShell** run `wsl --version`. The first line, `WSL version:`, must be 2.0.0 or higher.
   If it is lower, or the command is not recognised, run `wsl --update`.
2. Open **Notepad** and paste:
   ```ini
   [wsl2]
   networkingMode=mirrored
   ```
   Click **File → Save as**, set **Save as type** to **All files**, and save it as
   `%UserProfile%\.wslconfig`, the folder `C:\Users\<your Windows name>\` with the file name
   `.wslconfig`. If that file already exists, add the two lines to it instead.
3. In **PowerShell**: `wsl --shutdown`. Then open Ubuntu again and start the server again (A4).
4. Allow incoming connections to WSL on port 8080. In **PowerShell run as administrator**:
   ```powershell
   New-NetFirewallHyperVRule -Name AGRAV -DisplayName "AGRAV 8080" -Direction Inbound -VMCreatorId '{40E0AC32-46A5-438A-A0B2-2B479E8F2E90}' -Protocol TCP -LocalPorts 8080
   ```
5. Find Windows' address: in **PowerShell** run `ipconfig` and read the `IPv4 Address` of your
   Wi-Fi or Ethernet adapter, for example `192.168.1.20`. On the phone, open
   `http://192.168.1.20:8080/agrav/`.

**Way 2, port forwarding (Windows 10, or Windows 11 without mirrored networking):**

1. In **Ubuntu**: `hostname -I` and note the first address, for example `172.28.144.5`.
2. In **PowerShell run as administrator**, using that address:
   ```powershell
   netsh interface portproxy add v4tov4 listenport=8080 listenaddress=0.0.0.0 connectport=8080 connectaddress=172.28.144.5
   New-NetFirewallRule -DisplayName "AGRAV 8080" -Direction Inbound -Protocol TCP -LocalPort 8080 -Action Allow
   ```
3. Find Windows' address with `ipconfig` as in Way 1, step 5, and open
   `http://<that address>:8080/agrav/` on the phone.
4. **WSL's address changes every time WSL or Windows restarts.** When the phone stops connecting,
   run `hostname -I` again and replace the forward:
   ```powershell
   netsh interface portproxy delete v4tov4 listenport=8080 listenaddress=0.0.0.0
   netsh interface portproxy add v4tov4 listenport=8080 listenaddress=0.0.0.0 connectport=8080 connectaddress=<the new address>
   ```

### A8. Remove everything from part A

1. Stop the server: `Ctrl` + `C` in its terminal.
2. Delete the game. **This also deletes its saved data** (`~/agrav/data`):
   ```sh
   rm -rf ~/agrav ~/.npm
   ```
3. If you opened the firewall in A5: `sudo ufw delete allow 8080/tcp`.
4. Node.js, **only if you installed it in A1 for this and nothing else uses it**:
   ```sh
   sudo apt-get purge -y nodejs
   sudo rm -f /etc/apt/sources.list.d/nodesource.sources /usr/share/keyrings/nodesource.gpg /etc/apt/preferences.d/nodejs /etc/apt/preferences.d/nsolid
   sudo apt-get update
   sudo apt-get autoremove -y
   ```
   The `rm` line removes the four files NodeSource's set-up script added. `node -v` should now
   say `command not found`.
5. Leave git and curl installed: most systems had them already, and other things use them.
6. WSL, if you did A7:
   - Way 1: delete the `networkingMode=mirrored` line from `%UserProfile%\.wslconfig`, or the
     whole file if you created it, then run `wsl --shutdown` in PowerShell. In **PowerShell run as
     administrator**: `Remove-NetFirewallHyperVRule -Name AGRAV`.
   - Way 2: in **PowerShell run as administrator**:
     ```powershell
     netsh interface portproxy delete v4tov4 listenport=8080 listenaddress=0.0.0.0
     Remove-NetFirewallRule -DisplayName "AGRAV 8080"
     ```
7. WSL itself, **only if you installed it just for this. It permanently deletes everything inside
   that Ubuntu.** In PowerShell, `wsl --list` shows its name; then `wsl --unregister Ubuntu-24.04`.

---

## B. Install it as a service

### B0. What you need, and what the installer changes

You need:
- **Ubuntu 22.04 or 24.04** with sudo, on a server, or in WSL with systemd turned on (B1).
- **For https (optional):** a domain name, for example `games.yourdomain.com`, whose DNS **A
  record** points to the server's public IP address. Ports **80 and 443** must also be open in
  your hosting provider's firewall ("security group"). Without a domain the server works over
  plain http at `http://<server IP>/agrav/`.

The installer, `deploy/install.sh`, is written for **a machine dedicated to the game**. It:
- installs the packages `ca-certificates curl git nginx ufw`, plus Node.js 22 from NodeSource if
  `/usr/bin/node` is missing or older (the same four files as A1);
- creates a system user `agrav`, which the server runs as;
- puts the game in `/opt/agrav` and its saved data in `/var/lib/agrav`;
- installs the systemd service `agrav`. It starts at boot, restarts after a crash, and listens
  only on `127.0.0.1:8080`, so it is not reachable directly from outside;
- installs the nginx web server with the site `agrav` on port 80, and **switches off nginx's
  default site**. **If this machine already runs other websites on nginx, do not use the
  installer**: its site would take theirs over;
- **switches on the ufw firewall** (not on WSL), allowing only SSH, on every port the SSH server
  is set to, and web traffic on ports 80 and 443. **Anything else this machine offers to the
  outside becomes unreachable.**

### B1. WSL only: switch on systemd

1. Check whether it is already on:
   ```sh
   ps -p 1 -o comm=
   ```
   If it prints `systemd`, go to B2.
2. Otherwise open the WSL settings file:
   ```sh
   sudo nano /etc/wsl.conf
   ```
   and add these two lines at the end:
   ```ini
   [boot]
   systemd=true
   ```
   Save with `Ctrl` + `O` then `Enter`, and exit with `Ctrl` + `X`.
3. In **PowerShell**: `wsl --shutdown`. Open Ubuntu again and repeat step 1: it must now print
   `systemd`.

On WSL, use `localhost` as the domain in B3 and skip https (B5); a certificate needs a public
domain. To reach it from a phone, do [A7](#a7-wsl-only-let-phones-on-your-wi-fi-reach-the-server)
with port **80** in place of 8080 everywhere.

### B2. Get the installer

```sh
sudo apt-get update
sudo apt-get install -y git
git clone https://github.com/mstevana/agrav.git ~/agrav-installer
```
This copy is only used to run the installer; the installer makes the server's own copy in
`/opt/agrav`.

### B3. Run the installer

Replace `games.yourdomain.com` with your domain, or with the server's IP address if you have no
domain (`localhost` on WSL):
```sh
sudo bash ~/agrav-installer/deploy/install.sh https://github.com/mstevana/agrav.git games.yourdomain.com
```
It takes a few minutes and prints its steps (`== packages`, `== user + checkout`, `== systemd`,
`== nginx`, `== firewall`). It ends with:
```
Installed. Health: curl -s http://127.0.0.1:8080/api/health
Site:     http://games.yourdomain.com/agrav/
```
If it stops with an error, nothing after that point was done: see
[Troubleshooting](#troubleshooting).

### B4. Check that it works

1. The service:
   ```sh
   systemctl status agrav
   ```
   It shows `Active: active (running)`. Press `q` to get the prompt back.
2. The server answers:
   ```sh
   curl -s http://127.0.0.1:8080/api/health
   ```
   It prints a line starting with `{"ok":true`.
3. nginx in front of it:
   ```sh
   curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1/agrav/
   ```
   It prints `200`.
4. In a browser: `http://games.yourdomain.com/agrav/`, or `http://<server IP>/agrav/`.

### B5. Add https (needs the domain)

```sh
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d games.yourdomain.com
```
certbot asks for an e-mail address and for you to accept its terms. If it asks whether to
redirect HTTP to HTTPS, choose to redirect. It ends with `Congratulations! You have successfully
enabled HTTPS`. The game is then at `https://games.yourdomain.com/agrav/`. The certificate renews
itself; to check that renewal works:
```sh
sudo certbot renew --dry-run
```

### B6. Day to day

| to… | run |
|---|---|
| see whether it is running | `systemctl status agrav` (press `q` to leave) |
| watch its log live | `sudo journalctl -u agrav -f` (`Ctrl` + `C` to stop watching) |
| restart it | `sudo systemctl restart agrav` |
| stop it / start it | `sudo systemctl stop agrav` / `sudo systemctl start agrav` |
| stop it starting at boot | `sudo systemctl disable agrav` (`enable` to undo) |
| update to the latest version | `sudo bash /opt/agrav/deploy/install.sh https://github.com/mstevana/agrav.git games.yourdomain.com` |
| back up the saved data | `sudo tar czf ~/agrav-data.tgz -C /var/lib agrav` |

Updating re-runs the installer: it fetches the new version, reinstalls what it needs and restarts
the service. It leaves your nginx site, https included, as it is. **A restart ends any race in
progress**, so update when nobody is playing.

To change a setting, for example how many rooms may run at once:
```sh
sudo systemctl edit agrav
```
In the editor that opens, write the two lines below in the space it leaves for them, save and exit:
```ini
[Service]
Environment=MAX_ROOMS=128
```
Then `sudo systemctl restart agrav`. The settings are listed in `README.md` under "Deploy on
Ubuntu". Do not change `PORT` or `HOST` here: nginx expects the server on `127.0.0.1:8080`.

### B7. Remove everything from part B

Do the steps in this order.

1. If you want to keep the saved data, back it up first (B6).
2. **The service:**
   ```sh
   sudo systemctl disable --now agrav
   sudo rm -f /etc/systemd/system/agrav.service
   sudo rm -rf /etc/systemd/system/agrav.service.d
   sudo systemctl daemon-reload
   ```
   `systemctl status agrav` now says `Unit agrav.service could not be found`.
3. **The certificate**, if you did B5:
   ```sh
   sudo certbot delete --cert-name games.yourdomain.com
   sudo apt-get purge -y certbot python3-certbot-nginx
   ```
4. **The nginx site:**
   ```sh
   sudo rm -f /etc/nginx/sites-enabled/agrav /etc/nginx/sites-available/agrav
   ```
   Then choose one:
   - *keep nginx* and give it back its default page:
     ```sh
     sudo ln -s /etc/nginx/sites-available/default /etc/nginx/sites-enabled/default
     sudo nginx -t && sudo systemctl reload nginx
     ```
   - *remove nginx entirely*, if nothing else on this machine uses it:
     ```sh
     sudo apt-get purge -y nginx nginx-common
     ```
5. **The game and its data.** This permanently deletes the saved careers:
   ```sh
   sudo rm -rf /opt/agrav /var/lib/agrav
   ```
6. **The service user:**
   ```sh
   sudo userdel agrav
   ```
   `getent passwd agrav` now prints nothing; its group goes with it.
7. **The firewall** (not on WSL). The installer switched it on. First look at it:
   ```sh
   sudo ufw status
   ```
   - If the firewall was off before you installed the game and you want it off again:
     `sudo ufw disable`.
   - To keep it on but close the web ports: `sudo ufw delete allow 'Nginx Full'`.
   - **Do not delete the `OpenSSH` rule on a remote server**: you would lock yourself out of it.
8. **Node.js**, if nothing else uses it: the same commands as [A8](#a8-remove-everything-from-part-a), step 4.
9. **The installer's copy:** `rm -rf ~/agrav-installer`
10. Tidy up packages nothing needs any more: `sudo apt-get autoremove -y`. Leave `git`, `curl`,
    `ca-certificates` and `ufw`: most systems had them already.
11. On WSL, to switch systemd off again: remove the `[boot]` and `systemd=true` lines from
    `/etc/wsl.conf` (`sudo nano /etc/wsl.conf`), then `wsl --shutdown` in PowerShell.

---

## Troubleshooting

- **`node: command not found`, or `node -v` shows a version below 22:** do A1, steps 4 to 6.
- **`EADDRINUSE`:** something already uses the port. Usually it is another copy of the server:
  close its terminal, or `sudo systemctl stop agrav`. Or start this one on another port
  (`PORT=3000 npm start`).
- **The phone cannot connect:** is it on the same Wi-Fi? Is the address right, with `http://` and
  the port (`:8080`)? Check the firewall (A5) and, on WSL, A7.
- **The installer says `systemd is not running`:** see B1.
- **The installer stops at `nginx -t` with `socket() [::]:80 failed (97: Address family not
  supported by protocol)`:** IPv6 is switched off on this machine. Remove the IPv6 line from the
  site and run the installer again:
  ```sh
  sudo sed -i '/listen \[::\]:80;/d' /etc/nginx/sites-available/agrav
  ```
- **The service will not start:** read its last messages with `sudo journalctl -u agrav -n 50`.
  `status=203/EXEC` means `/usr/bin/node` is missing: do A1 steps 4 to 6, then
  `sudo systemctl restart agrav`.
- **certbot fails:** the domain's A record must point to this server (`getent hosts
  games.yourdomain.com` prints its IP), and port 80 must be open at your hosting provider.
