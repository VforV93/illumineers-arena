import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: ALL WAYS HERE ARE MY WAYS Whenever this character quests, your other Villain characters get +1 <STRENGTH> this turn.
export default class QueenOfHeartsWonderlandEmpress extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '20_INK',
            internalName: 'queen of hearts_wonderland empress',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[ALL WAYS HERE ARE MY WAYS] Whenever this character quests, your other Villain characters get +1 <LORE> this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters({
                    condition: (card) => card !== context.source && card.hasSomeSubtype(Subtype.Villain),
                }),
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 0,
                    willpower: 0,
                    lore: 1,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),
        });
    }
}
