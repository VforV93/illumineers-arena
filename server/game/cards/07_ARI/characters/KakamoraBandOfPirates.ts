import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SHOWBOATING While you have another Pirate character in play, this character gains Challenger +3. (While challenging, this character gets +3.)
// flavor_text: They're... kinda cute. —Moana

export default class KakamoraBandOfPirates extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '192_ARI',
            internalName: 'kakamora_band of pirates',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[SHOWBOATING] While you have another Pirate character in play, this character gains Challenger +3.',
            condition: (context) =>
                context.source.owner.getPlayCharacters().some(
                    (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Pirate) && card.uuid !== context.source.uuid
                ),
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 3 })
        });
    }
}
