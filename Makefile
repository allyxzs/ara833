.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara833 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara833 demo

grafico:
	./bin/ara833 grafico assets/grafico.svg

serve:
	./bin/ara833 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara833 grafico /tmp/ara833-grafico-check.svg
	diff assets/grafico.svg /tmp/ara833-grafico-check.svg
	./bin/ara833 demo > /dev/null
	./bin/ara833 legibilidade exemplo/cartaz-show.json > /dev/null

clean:
	rm -rf node_modules dist
