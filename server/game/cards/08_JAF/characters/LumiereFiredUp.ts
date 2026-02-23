import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 ... Evasive ... SACREBLEU! Whenever one of your items is banished, this character gets +1 this turn.
export default class LumiereFiredUp extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '139_JAF',
            internalName: 'lumiere_fired up',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SACREBLEU!] Whenever one of your items is banished, this character gets +1 <LORE> this turn.',
            when: {
                onCardBanished: (event, context) =>
                    event.card.isItem() && event.card.owner === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: [context.source],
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
