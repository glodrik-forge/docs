---
title: Windows hosts
description: Prepare Windows hosts, create their credential, and run playbooks on them.
---

Glodrik connects to Windows over WinRM or SSH, directly or through a [gateway](/administration/gateways). Windows Server 2025 is the tested target. Start with one host and confirm that a short playbook can connect before you run against a group.

1. Choose [WinRM over HTTPS](#prepare-winrm) or [SSH](#ssh) and prepare the host.
2. [Create a Windows machine credential](#create-the-credential) and assign it to the host, group, or template.
3. [Run a connection test](#run-a-connection-test) with your template limited to that host.

## Choose a login

| Login method | Accounts | Good to know |
| --- | --- | --- |
| Negotiate (default) | Domain, local | Uses Kerberos when it can, otherwise NTLM. |
| [Kerberos](#kerberos) | Domain | Needs DNS names and reachable domain controllers. |
| NTLM | Domain, local | Works with IP addresses. |
| CredSSP | Domain, local | Gives the host the password, so that tasks can sign in to further servers, such as a file share. |
| [Client certificate](#client-certificate) | Local | No password for the login. HTTPS only. |
| Basic | Local | Use it over HTTPS only: without it, the password is readable on the network. |

[SSH](#ssh) with a key or a password works for domain and local accounts.

The account has to be an administrator on the host, as most of Ansible's Windows modules expect.

## Prepare WinRM

Run the commands in PowerShell as an administrator, or roll out the same settings with a group policy.

1. Turn on WinRM. Windows Server has it on by default.

    ```powershell
    Enable-PSRemoting -Force
    ```

2. Add an HTTPS listener. Use a server certificate for the DNS name Glodrik connects to, installed in the computer's personal certificate store. See [Microsoft's WinRM HTTPS setup guide](https://learn.microsoft.com/en-us/troubleshoot/windows-client/system-management-components/configure-winrm-for-https) for the certificate requirements.

   ```powershell
   $name = 'web01.example.com'
   $cert = Get-ChildItem Cert:\LocalMachine\My -DnsName $name | Select-Object -First 1
   New-Item -Path WSMan:\localhost\Listener -Transport HTTPS -Address * -CertificateThumbPrint $cert.Thumbprint -Force
   ```

3. Open the port, for the addresses of your Glodrik workers or the gateway only:

    ```powershell
    New-NetFirewallRule -Name WinRM-HTTPS -DisplayName 'WinRM over HTTPS' -Direction Inbound -Protocol TCP -LocalPort 5986 -RemoteAddress 192.0.2.10 -Action Allow
    ```

4. Turn on the login methods you need. Negotiate, NTLM and Kerberos are on by default.

    ```powershell
    Enable-WSManCredSSP -Role Server -Force                        # CredSSP
    Set-Item WSMan:\localhost\Service\Auth\Certificate $true       # client certificate
    Set-Item WSMan:\localhost\Service\Auth\Basic $true             # Basic, HTTPS only
    ```

HTTP on port 5985 also works. Except with Basic, the messages are then encrypted by the login itself.

## Create the credential

1. Open **Credentials → New credential**, choose the owner, and keep the type **Machine**.
2. Enter the **Username**: `user` for a local account, `user@example.com` or `EXAMPLE\user` for a domain account.
3. Set **Platform** to **Windows**, then choose your connection and login method. For WinRM, the defaults are Negotiate over HTTPS.
4. Enter the password. The **Become password** is for tasks that run as another user.
5. If the hosts' certificates come from your own CA or are self-signed, open **Connection settings** and add the CA's or the self-signed certificates under **Server certificate authorities**.

Select the credential on the host or its group, use it on the template, or set it as a default. See [Machine credentials](/use/credentials) for how Glodrik picks a credential.

[![Details of a Windows machine credential using Kerberos and WinRM over HTTPS.](/media/screenshots/windows-credential.webp)](/media/screenshots/windows-credential.webp)

## Set it per host or group

All connection settings of a credential are optional. Ansible's connection variables on the inventory, a group or a host win over them:

```yaml
ansible_connection: winrm
ansible_winrm_transport: ntlm
ansible_winrm_scheme: https
```

`ansible_connection` can be `psrp`, `winrm` or `ssh`. Logins such as `ansible_user` and `ansible_password` always come from the credential, and connection variables can't be templates. Set a port as the host's **Port** or a group's `ansible_port`; without one Glodrik uses 5986 for HTTPS, 5985 for HTTP and 22 for SSH.

## Use an environment with the Windows libraries

Glodrik's management EE has what Windows hosts need. Your own [execution environment](/use/environments) needs the Python package `pypsrp`, or `pywinrm` for `ansible_connection: winrm`, and the collection `ansible.windows`. It needs no Kerberos or CredSSP libraries, because Glodrik logs in outside of it. For SSH it needs the collection only.

## Run a connection test

Add the Windows host to an [inventory](/use/inventories) in a group named `windows`, and create a [template](/use/templates) for this playbook. Set the template's **Limit** to the test host's inventory name.


```yaml
- hosts: windows
  gather_facts: false
  tasks:
    - name: Check the connection
      ansible.windows.win_ping:

    - name: Show the user
      ansible.windows.win_whoami:
```

After launch, open **Hosts** to see whether the test host was reached. Open **Output** for the responses from `win_ping` and `win_whoami`.

[![The Hosts tab of a completed Windows baseline job shows results per server.](/media/screenshots/windows.webp)](/media/screenshots/windows.webp)

To run a task as another user, use `become: true` with `become_user`. Glodrik runs it with the credential's become password. Accounts like `SYSTEM` need none.

## Kerberos

- The username is `user@example.com`, with the DNS name of the domain. `EXAMPLE\user` doesn't work for Kerberos, nor does another login suffix than the domain's DNS name.
- Hosts need their DNS name, as the address or, with an IP address, as the name in the inventory. For another name, set `ansible_psrp_negotiate_hostname_override`, or `ansible_winrm_kerberos_hostname_override` for `winrm`.
- The clocks of the Glodrik host, the hosts and the domain controllers may differ by 5 minutes at most.
- The workers find the domain controllers through DNS. If their DNS server doesn't know the domain, enter the **Domain controllers** in the credential's **Connection settings**.
- For hosts behind a gateway, always enter them. The gateway then needs to reach them on TCP 88.

## Client certificate

Create a certificate for a local account, here `automation`:

```sh
openssl req -x509 -newkey rsa:2048 -nodes -days 1095 -subj "/CN=automation" \
  -addext "extendedKeyUsage=clientAuth" \
  -addext "subjectAltName=otherName:1.3.6.1.4.1.311.20.2.3;UTF8:automation@localhost" \
  -keyout automation.key -out automation.pem
```

Copy `automation.pem`, never the key, to the host. Trust it there, assign it to the account, and restart WinRM:

```powershell
$cert = Import-Certificate automation.pem -CertStoreLocation Cert:\LocalMachine\Root
Import-Certificate automation.pem -CertStoreLocation Cert:\LocalMachine\TrustedPeople
New-Item -Path WSMan:\localhost\ClientCertificate -Subject 'automation@localhost' -URI * -Issuer $cert.Thumbprint -Credential (Get-Credential automation) -Force
Restart-Service WinRM
```

In the credential choose the login method **Client certificate**, paste the contents of `automation.pem` and `automation.key` one after the other, and leave the username empty. After a change of the account's password, assign the certificate again.

## SSH

Windows Server 2025 has the OpenSSH server installed, earlier versions have it as an optional feature. Turn it on:

```powershell
Set-Service sshd -StartupType Automatic
Start-Service sshd
New-NetFirewallRule -Name SSH -DisplayName 'SSH' -Direction Inbound -Protocol TCP -LocalPort 22 -RemoteAddress 192.0.2.10 -Action Allow
```

For a login with a key, add the public key to the file for administrators:

```powershell
$keys = 'C:\ProgramData\ssh\administrators_authorized_keys'
Add-Content $keys 'ssh-ed25519 AAAA… automation'
icacls $keys /inheritance:r /grant 'SYSTEM:F' '*S-1-5-32-544:F'
```

In the credential set **Connection** to **SSH**. If the hosts' OpenSSH `DefaultShell` is PowerShell, set **Shell** to **PowerShell** under **Connection settings**.

## Troubleshoot

A host Glodrik can't connect to is unreachable in the job, with the reason in the output.

| Message | Check |
| --- | --- |
| `its certificate isn't trusted` | The CA in the credential, and that the certificate has the name or address Glodrik connects to. |
| `login refused` | Username and password, that the login method is on, and that the account is an administrator. |
| `timed out`, `connection refused` | The listener, the port and the firewall. |
| `its gateway can't reach` | The way from the gateway to the host. |
| `no domain controller answers` | DNS, the **Domain controllers** in the credential, and TCP 88. |
| `Kerberos needs the host's DNS name` | The host's address or inventory name. |
| `templates can't be used for it` | The connection variable: it needs a fixed value. |

If a local administrator other than the built-in one is refused or lacks rights, Windows may be filtering its rights over the network. This setting turns that off:

```powershell
New-ItemProperty -Path HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System -Name LocalAccountTokenFilterPolicy -Value 1 -PropertyType DWord -Force
```

After a refused login, Glodrik waits 10 seconds before it tries the host again, so that retries don't lock the account.
