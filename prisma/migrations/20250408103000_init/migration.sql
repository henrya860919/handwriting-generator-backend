-- CreateTable
CREATE TABLE "projects" (
    "id" SERIAL NOT NULL,
    "token" VARCHAR(32) NOT NULL,
    "font_name" VARCHAR(100) NOT NULL,
    "char_set" VARCHAR(20) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "glyphs" (
    "id" SERIAL NOT NULL,
    "project_id" INTEGER NOT NULL,
    "character" VARCHAR(10) NOT NULL,
    "svg_path" TEXT NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "glyphs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "projects_token_key" ON "projects"("token");

-- CreateIndex
CREATE UNIQUE INDEX "glyphs_project_id_character_key" ON "glyphs"("project_id", "character");

-- AddForeignKey
ALTER TABLE "glyphs" ADD CONSTRAINT "glyphs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
