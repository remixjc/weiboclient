import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Loader2, SendHorizontal, SmilePlus } from "lucide-react";
import { weiboClient } from "../../api/client";

const maxLength = 280;

export function Composer() {
  const [text, setText] = useState("");
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: weiboClient.compose,
    onSuccess: () => {
      setText("");
      queryClient.invalidateQueries({ queryKey: ["timeline"] });
    },
  });

  const remaining = maxLength - text.length;

  return (
    <section className="composer">
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="有什么新鲜事想分享？"
        maxLength={maxLength}
      />
      <div className="composer-footer">
        <div className="composer-tools">
          <button type="button" title="添加图片">
            <ImagePlus size={18} />
          </button>
          <button type="button" title="添加表情">
            <SmilePlus size={18} />
          </button>
          <span className={remaining < 30 ? "count is-low" : "count"}>{remaining}</span>
        </div>
        <button
          className="primary-button compact"
          type="button"
          disabled={!text.trim() || mutation.isPending}
          onClick={() => mutation.mutate({ text: text.trim() })}
        >
          {mutation.isPending ? <Loader2 className="spin" size={18} /> : <SendHorizontal size={18} />}
          发布
        </button>
      </div>
    </section>
  );
}
