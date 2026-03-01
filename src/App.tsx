import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://dxwcihxfgoahjxoezsok.supabase.co",
  "sb_publishable_GnupJopWx_hSTDVwQfLVQg_BB0RZzTs"
);

export default function App() {
  const [page, setPage] = useState("login");
  const [users, setUsers] = useState<any[]>([]);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [roleSelect, setRoleSelect] = useState("user");

  const role = localStorage.getItem("role");
  const currentName = localStorage.getItem("name");

  useEffect(() => {
    if (role) setPage("dashboard");
  }, []);

  async function login() {
    const { data } = await supabase
      .from("users_access")
      .select("*")
      .eq("code", code)
      .single();

    if (!data) return alert("ไม่มีสิทธิ์เข้าใช้งาน");

    localStorage.setItem("role", data.role);
    localStorage.setItem("name", data.name);
    setPage("dashboard");
  }

  function logout() {
    localStorage.clear();
    setPage("login");
  }

  async function fetchUsers() {
    const { data } = await supabase.from("users_access").select("*");
    if (data) setUsers(data);
  }

  async function addUser() {
    if (role !== "admin") return alert("ไม่มีสิทธิ์");

    await supabase.from("users_access").insert([
      { code, name, role: roleSelect, status: "active" },
    ]);
    fetchUsers();
  }

  async function deleteUser(id: number) {
    if (role !== "admin") return alert("ไม่มีสิทธิ์");

    await supabase.from("users_access").delete().eq("id", id);
    fetchUsers();
  }

  // ================= LOGIN =================

  if (page === "login") {
    return (
      <div style={styles.loginWrapper}>
        <div style={styles.loginBox}>
          <h1>1284</h1>
          <p>Enterprise Management System</p>
          <input
            placeholder="เลข 13 หลัก"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            style={styles.input}
          />
          <button style={styles.primaryBtn} onClick={login}>
            เข้าสู่ระบบ
          </button>
        </div>
      </div>
    );
  }

  // ================= DASHBOARD LAYOUT =================

  return (
    <div style={styles.layout}>
      <aside style={styles.sidebar}>
        <h2>1284</h2>
        <div style={styles.menu} onClick={() => setPage("dashboard")}>
          Dashboard
        </div>
        {role === "admin" && (
          <div style={styles.menu} onClick={() => { fetchUsers(); setPage("admin"); }}>
            User Management
          </div>
        )}
        <div style={styles.menu} onClick={logout}>
          Logout
        </div>
      </aside>

      <main style={styles.main}>
        <div style={styles.topbar}>
          {currentName} ({role})
        </div>

        {page === "dashboard" && (
          <div>
            <h1>Dashboard</h1>
            <p>ยินดีต้อนรับเข้าสู่ระบบบริษัท 1284</p>
          </div>
        )}

        {page === "admin" && role === "admin" && (
          <div>
            <h1>User Management</h1>

            <div style={styles.card}>
              <input
                placeholder="เลข 13 หลัก"
                onChange={(e) => setCode(e.target.value)}
                style={styles.input}
              />
              <input
                placeholder="ชื่อ"
                onChange={(e) => setName(e.target.value)}
                style={styles.input}
              />
              <select onChange={(e) => setRoleSelect(e.target.value)}>
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
              <button style={styles.primaryBtn} onClick={addUser}>
                เพิ่ม
              </button>
            </div>

            {users.map((u) => (
              <div key={u.id} style={styles.userRow}>
                {u.name} ({u.role})
                <button onClick={() => deleteUser(u.id)}>ลบ</button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

const styles: any = {
  loginWrapper: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg,#C51f47,#ad445a)",
  },
  loginBox: {
    background: "white",
    padding: 40,
    borderRadius: 10,
    textAlign: "center",
  },
  layout: {
    display: "flex",
    minHeight: "100vh",
  },
  sidebar: {
    width: 220,
    background: "#C51f47",
    color: "white",
    padding: 20,
  },
  main: {
    flex: 1,
    background: "#f4f6f9",
    padding: 30,
  },
  topbar: {
    marginBottom: 20,
  },
  menu: {
    marginTop: 15,
    cursor: "pointer",
  },
  card: {
    background: "white",
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
  },
  input: {
    display: "block",
    marginBottom: 10,
    padding: 8,
  },
  primaryBtn: {
    background: "#C51f47",
    color: "white",
    border: "none",
    padding: "8px 15px",
  },
  userRow: {
    marginBottom: 10,
  },
};