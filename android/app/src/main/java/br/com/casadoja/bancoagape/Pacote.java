package br.com.casadoja.bancoagape;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/** Baixar, conferir e extrair pacotes de atualização. Java puro, sem Android, para poder ser testado fora do celular. */
final class Pacote {
    interface Progresso { void em(int porcento); }
    private Pacote() {}

    private static HttpURLConnection abrir(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000); c.setReadTimeout(30000); c.setUseCaches(false);
        c.setRequestProperty("Cache-Control", "no-cache");
        if (c.getResponseCode() != 200) { int k = c.getResponseCode(); c.disconnect(); throw new IOException("HTTP " + k); }
        return c;
    }
    static String texto(String url) throws IOException {
        HttpURLConnection c = abrir(url);
        try (InputStream in = c.getInputStream()) {
            ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[8192]; int n;
            while ((n = in.read(b)) > 0) { o.write(b, 0, n); if (o.size() > 65536) throw new IOException("Resposta grande demais"); }
            return o.toString("UTF-8");
        } finally { c.disconnect(); }
    }
    /** Baixa para um arquivo .parte e só entrega o destino se o SHA-256 bater. */
    static void baixar(String url, File destino, String sha256, long tamanho, Progresso p) throws Exception {
        File parte = new File(destino.getPath() + ".parte"); MessageDigest md = MessageDigest.getInstance("SHA-256");
        HttpURLConnection c = abrir(url);
        try (InputStream in = new BufferedInputStream(c.getInputStream()); OutputStream out = new FileOutputStream(parte)) {
            long total = tamanho > 0 ? tamanho : c.getContentLength(), lido = 0; int ult = -1, n; byte[] b = new byte[32768];
            while ((n = in.read(b)) > 0) {
                out.write(b, 0, n); md.update(b, 0, n); lido += n;
                if (tamanho > 0 && lido > tamanho) throw new IOException("Arquivo maior que o esperado");
                int k = total > 0 ? (int) Math.min(100, lido * 100 / total) : 0;
                if (k != ult) { ult = k; p.em(k); }
            }
        } catch (Exception e) { parte.delete(); throw e; } finally { c.disconnect(); }
        StringBuilder h = new StringBuilder(); for (byte x : md.digest()) h.append(String.format("%02x", x & 0xff));
        if (!h.toString().equalsIgnoreCase(sha256)) { parte.delete(); throw new IOException("O arquivo chegou incompleto"); }
        destino.delete(); if (!parte.renameTo(destino)) throw new IOException("Não foi possível salvar");
    }
    /** Extrai numa pasta temporária e só depois assume o nome final: nunca fica meia atualização. */
    static void extrair(File zip, File pasta) throws IOException {
        File tmp = new File(pasta.getPath() + ".tmp"); apagar(tmp); apagar(pasta); if (!tmp.mkdirs()) throw new IOException("Sem espaço no celular");
        String base = tmp.getCanonicalPath() + File.separator;
        try (ZipInputStream z = new ZipInputStream(new BufferedInputStream(new FileInputStream(zip)))) {
            ZipEntry e; byte[] b = new byte[32768]; int n;
            while ((e = z.getNextEntry()) != null) {
                File f = new File(tmp, e.getName());
                if (!(f.getCanonicalPath() + (e.isDirectory() ? File.separator : "")).startsWith(base)) throw new IOException("Pacote inválido");
                if (e.isDirectory()) { f.mkdirs(); continue; }
                f.getParentFile().mkdirs(); try (OutputStream o = new FileOutputStream(f)) { while ((n = z.read(b)) > 0) o.write(b, 0, n); }
            }
        } catch (IOException e) { apagar(tmp); throw e; }
        if (!new File(tmp, "index.html").isFile()) { apagar(tmp); throw new IOException("Pacote inválido"); }
        if (!tmp.renameTo(pasta)) { apagar(tmp); throw new IOException("Não foi possível salvar"); }
    }
    static void apagar(File f) { File[] l = f.listFiles(); if (l != null) for (File x : l) apagar(x); f.delete(); }
}
