# Firebase Realtime Database Rules

## กฎปัจจุบัน (อัปเดตแล้ว)

```json
{
  "rules": {
    "entries": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "metadata": {
      ".read": true,
      ".write": "auth != null"
    }
  }
}
```

## คำอธิบาย

### entries
- **อ่านได้**: เฉพาะผู้ที่ login แล้ว
- **เขียนได้**: เฉพาะผู้ที่ login แล้ว

### metadata
- **อ่านได้**: ทุกคน (สำหรับ dropdown options)
- **เขียนได้**: เฉพาะผู้ที่ login แล้ว

## วิธีอัปเดต Rules ด้วยตนเอง

1. ไปที่ [Firebase Console > Realtime Database](https://console.firebase.google.com/u/0/project/fir-realtimeweb-8ce12/database/fir-realtimeweb-8ce12/data)
2. คลิกแท็บ "Rules" หรือ "กฎ"
3. วาง JSON ด้านบนลงไป
4. คลิก "Publish" หรือ "เผยแพร่"

## หมายเหตุ

หลังจากอัปเดต Rules แล้ว ให้รีเฟรชหน้าเว็บแอพและลองบันทึกข้อมูลใหม่
