import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: QUICK-STEP While you have an item card in your discard, this character gains Evasive.
export default class LumiereNimbleCandelabra extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '128_JAF',
            internalName: 'lumiere_nimble candelabra',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[QUICK-STEP] While you have an item card in your discard, this character gains Evasive.',
            condition: (context) => context.player.discardZone.getCards().some((card) => card.isItem()),
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive }),
        });
    }
}
