import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { Card } from '../../../core/card/Card';
import { ZoneName } from '../../../core/Constants';
import type { Player } from '../../../core/Player';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GoofyGalumphingGumshoe extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '24_WHI',
            internalName: 'goofy_galumphing gumshoe',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        // HOT PURSUIT is one printed ability with two trigger conditions. Display it as a single
        // panel entry; the two registered triggers below carry the actual mechanics and are hidden
        // from the panel via `hideFromPanel: true`.
        this.addPrintedTextAbility({
            name: '[HOT PURSUIT]',
            text: 'When you play this character and whenever he quests, each opposing character gets -1 <STRENGTH> until the start of your next turn.'
        });

        registrar.addWhenPlayedAbility({
            title: '[HOT PURSUIT] When you play this character, each opposing character gets -1 <STRENGTH> until the start of your next turn.',
            hideFromPanel: true,
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const opposingCharacters = context.player.opponent.getPlayCharacters({ arena: ZoneName.Character });

                return opposingCharacters.map((card) =>
                    AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((ctx) =>
                        this.buildHotPursuitEffect(card, ctx.player)
                    )
                );
            }),
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[HOT PURSUIT] Whenever this character quests, each opposing character gets -1 <STRENGTH> until the start of your next turn.',
            hideFromPanel: true,
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const opposingCharacters = context.player.opponent.getPlayCharacters({ arena: ZoneName.Character });

                return opposingCharacters.map((card) =>
                    AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((ctx) =>
                        this.buildHotPursuitEffect(card, ctx.player)
                    )
                );
            }),
        });
    }

    private buildHotPursuitEffect(card: Card, targetPlayer: Player) {
        return {
            target: card,
            targetPlayer,
            effect: AbilityHelper.ongoingEffects.modifyStats({
                strength: -1,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        };
    }
}
