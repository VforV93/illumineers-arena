import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GoofyGalumphingGumshoe extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '24_WHI',
            internalName: 'goofy_galumphing gumshoe',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HOT PURSUIT] When you play this character, each opposing character gets -1 <STRENGTH> until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const opposingCharacters = context.player.opponent.getPlayCharacters({ arena: ZoneName.Character });

                return opposingCharacters.map((card) =>
                    AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((ctx) => ({
                        target: card,
                        targetPlayer: ctx.player,
                        effect: AbilityHelper.ongoingEffects.modifyStats({
                            strength: -1,
                            willpower: 0,
                            lore: 0,
                            moveCost: 0,
                            singerValue: 0,
                        }),
                    }))
                );
            }),
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[HOT PURSUIT] Whenever this character quests, each opposing character gets -1 <STRENGTH> until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const opposingCharacters = context.player.opponent.getPlayCharacters({ arena: ZoneName.Character });

                return opposingCharacters.map((card) =>
                    AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((ctx) => ({
                        target: card,
                        targetPlayer: ctx.player,
                        effect: AbilityHelper.ongoingEffects.modifyStats({
                            strength: -1,
                            willpower: 0,
                            lore: 0,
                            moveCost: 0,
                            singerValue: 0,
                        }),
                    }))
                );
            }),
        });
    }
}
