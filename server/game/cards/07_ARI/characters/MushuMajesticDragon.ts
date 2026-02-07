import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, KeywordName } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MushuMajesticDragon extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '137_ARI',
            internalName: 'mushu_majestic dragon',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[INTIMIDATING AND AWE-INSPIRING] Whenever one of your characters challenges, they gain Resist +2 during that challenge.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker.owner === context.source.owner &&
                    event.attack.targets?.some((target) => target.isCharacter()),
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisAttackCardEffect((context) => ({
                target: context.event.attack.attacker,
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 }),
            })),
        });

        registrar.addTriggeredAbility({
            title: '[GUARDIAN OF LOST SOULS] During your turn, whenever one of your characters banishes another character in a challenge, gain 2 lore.',
            when: {
                onCardBanished: (event, context) => {
                    if (!event.isDefeatedByAttacker || !event.card.isCharacter()) {
                        return false;
                    }
                    if (context.source.owner !== context.game.actionPhaseActivePlayer) {
                        return false;
                    }
                    const defeatSourceCard = DefeatCardSystem.defeatSourceCard(event);
                    if (!defeatSourceCard) {
                        return false;
                    }
                    return (
                        context.source.owner === context.game.actionPhaseActivePlayer &&
                        defeatSourceCard.owner === context.source.owner &&
                        event.defeatSource?.attack?.targets?.[0]?.isCharacter()
                    );
                },
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
        });
    }
}
