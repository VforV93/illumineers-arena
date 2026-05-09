import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: CUNNING MANEUVER When you play this character and whenever she's challenged, each opponent chooses and discards a card.

export default class JasmineDesertWarrior extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '78_URS',
            internalName: 'jasmine_desert warrior',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        // CUNNING MANEUVER is one printed ability with two trigger conditions. Display it as a single
        // panel entry; the two registered triggers below carry the actual mechanics and are hidden
        // from the panel via `hideFromPanel: true`.
        this.addPrintedTextAbility({
            name: '[CUNNING MANEUVER]',
            text: 'When you play this character and whenever she\'s challenged, each opponent chooses and discards a card.'
        });

        const discardEffect = AbilityHelper.immediateEffects.selectCard((context) => ({
            controller: RelativePlayer.Opponent,
            choosingPlayer: RelativePlayer.Opponent,
            zoneFilter: ZoneName.Hand,
            immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
        }));

        registrar.addWhenPlayedAbility({
            title: '[CUNNING MANEUVER] When you play this character, each opponent chooses and discards a card.',
            hideFromPanel: true,
            immediateEffect: discardEffect as any,
        });

        registrar.addTriggeredAbility({
            title: '[CUNNING MANEUVER] Whenever she\'s challenged, each opponent chooses and discards a card.',
            hideFromPanel: true,
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.targets.some((t) => t === context.source),
            },
            immediateEffect: discardEffect as any,
        });
    }
}
