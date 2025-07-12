import React, { useState } from "react";
import { db } from "@/utils/dbConfig";
import { Incomes } from "@/utils/schema";
import { eq } from "drizzle-orm";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import EmojiPicker from "emoji-picker-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

function IncomeItem({ budget, refreshData }) {
  const [expanded, setExpanded] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(budget.name);
  const [amount, setAmount] = useState(budget.amount);
  const [emojiIcon, setEmojiIcon] = useState(budget.icon);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const deleteIncome = async () => {
    await db.delete(Incomes).where(eq(Incomes.id, budget.id));
    toast("Income Source Deleted");
    refreshData();
  };

  const handleEditSave = async () => {
    await db
      .update(Incomes)
      .set({
        name: name,
        amount: Number(amount),
        icon: emojiIcon,
      })
      .where(eq(Incomes.id, budget.id));
    toast("Income Source Updated");
    setEditOpen(false);
    refreshData();
  };

  return (
    <div
      className="p-5 border rounded-2xl hover:shadow-md cursor-pointer"
      onClick={() => {
        if (!editOpen) setExpanded(!expanded);
      }}
    >
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl p-3 px-4 bg-slate-100 rounded-full">
            {budget.icon}
          </h2>
          <div>
            <h2 className="font-bold">{budget.name}</h2>
            <h2 className="text-sm text-gray-500">{budget.totalItem} Item</h2>
          </div>
        </div>
        <h2 className="font-bold text-primary text-lg">${budget.amount}</h2>
      </div>

      {expanded && (
        <div className="mt-4 flex gap-3">
          <Dialog
            open={editOpen}
            onOpenChange={(isOpen) => {
              setEditOpen(isOpen);
            }}
          >
            <DialogTrigger asChild>
              <Button
                className="bg-indigo-600 text-white hover:bg-indigo-700"
                onClick={(e) => {
                  e.stopPropagation(); // Prevent card toggle
                  setEditOpen(true);
                }}
              >
                Edit
              </Button>
            </DialogTrigger>
            <DialogContent onClick={(e) => e.stopPropagation()}>
              <DialogHeader>
                <DialogTitle>Edit Income Source</DialogTitle>
                <DialogDescription>
                  <div className="mt-4">
                    <Button
                      variant="outline"
                      className="text-lg mb-3"
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    >
                      {emojiIcon}
                    </Button>
                    {showEmojiPicker && (
                      <div className="absolute z-20">
                        <EmojiPicker
                          open={showEmojiPicker}
                          onEmojiClick={(e) => {
                            setEmojiIcon(e.emoji);
                            setShowEmojiPicker(false);
                          }}
                        />
                      </div>
                    )}
                    <div className="mb-3">
                      <label className="block text-sm font-medium">Name</label>
                      <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium">Amount</label>
                      <Input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                      />
                    </div>
                  </div>
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button
                    className="w-full mt-3 rounded-full"
                    onClick={handleEditSave}
                  >
                    Save Changes
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button
            className="bg-red-500 text-white hover:bg-red-600"
            onClick={(e) => {
              e.stopPropagation();
              deleteIncome();
            }}
          >
            Delete
          </Button>
        </div>
      )}
    </div>
  );
}

export default IncomeItem;
