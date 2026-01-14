import path from 'path';
import fs from 'fs';
import * as Contract from '../../game/core/utils/Contract';
import { CardDataGetter } from './CardDataGetter';
import type { ICardDataJson, ICardMapJson, ICardVariantsMapJson, IConstructedLegalityCardMapJson } from './CardDataInterfaces';


export class LocalFolderCardDataGetter extends CardDataGetter {
    public static async createAsync(folderRoot: string, isDevelopment = true): Promise<LocalFolderCardDataGetter> {
        // LocalFolderCardDataGetter.validateFolderContents(folderRoot, isDevelopment);  TODO: to be implemented

        const cardMap: ICardMapJson = await LocalFolderCardDataGetter.readFileAsync(folderRoot, CardDataGetter.cardMapFileName) as ICardMapJson;
        const constructedLegalityCardMap: IConstructedLegalityCardMapJson = await LocalFolderCardDataGetter.readFileAsync(folderRoot, CardDataGetter.constructedLegalityCardMapFileName) as IConstructedLegalityCardMapJson;

        const playableCardTitles = await (await LocalFolderCardDataGetter.readFileAsync(
            folderRoot,
            CardDataGetter.playableCardTitlesFileName)
        ) as string[];

        const setCodeMap = await LocalFolderCardDataGetter.readFileAsync(folderRoot, CardDataGetter.setCodeMapFileName)
            .then((data) => data as Record<string, string>);

        const cardVariantsMap: ICardVariantsMapJson = await LocalFolderCardDataGetter.readFileAsync(folderRoot, CardDataGetter.cardMapVariantsFileName) as ICardVariantsMapJson;

        return new LocalFolderCardDataGetter(folderRoot, cardMap, constructedLegalityCardMap, playableCardTitles, setCodeMap, cardVariantsMap);
    }

    protected constructor(
        folderRoot: string,
        cardMapJson: ICardMapJson,
        constructedLegalityCardMapJson: IConstructedLegalityCardMapJson,
        playableCardTitles: string[],
        setCodeMap: Record<string, string>,
        cardVariantsMapJson: ICardVariantsMapJson
    ) {
        super(cardMapJson, constructedLegalityCardMapJson, playableCardTitles, setCodeMap, cardVariantsMapJson);
        this.folderRoot = folderRoot;
    }

    protected readonly folderRoot: string;

    protected override getCardInternalAsync(relativePath: string): Promise<ICardDataJson> {
        return this.readFileAsync(relativePath)
            .then((data) => data as Promise<ICardDataJson>);
    }

    protected static getRelativePathFromInternalName(internalName: string) {
        return `Card/${internalName}.json`;
    }

    protected override getRelativePathFromInternalName(internalName: string) {
        return LocalFolderCardDataGetter.getRelativePathFromInternalName(internalName);
    }

    protected static async readFileAsync(folderRoot: string, relativePath: string): Promise<unknown> {
        const filePath = path.join(folderRoot, relativePath);
        Contract.assertTrue(fs.existsSync(filePath), `Data file ${filePath} does not exist`);

        return JSON.parse(await fs.promises.readFile(filePath, { encoding: 'utf8' }));
    }

    private readFileAsync(relativePath: string): Promise<unknown> {
        return LocalFolderCardDataGetter.readFileAsync(this.folderRoot, relativePath);
    }
}

