import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class FlintheartGlomgoldSchemingBillionaire extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '76_WHI',
            internalName: 'flintheart glomgold_scheming billionaire',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[TRY ME] While you have a character or location in play with a card under them, this character gains Ward.',
            condition: (context) => {
                const owner = context.source.owner;
                const playArea = [...owner.getPlayCharacters(), ...owner.getPlayLocations()];
                return playArea.some((card) => card.numberOfCardsUnder() > 0);
            },
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Ward })
        });
    }
}
