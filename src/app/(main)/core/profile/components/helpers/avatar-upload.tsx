import React from "react";

export function AvatarUpload({ onUpload }: { onUpload: (file: File) => void }) {
    return (
        <input type="file" accept="image/*" onChange={e => {
            if (e.target.files && e.target.files[0]) {
                onUpload(e.target.files[0]);
            }
        }} />
    );
}
